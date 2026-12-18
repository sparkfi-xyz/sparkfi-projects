import { execFileSync } from 'node:child_process'
import { parseIssue } from './registry.mjs'
import { existsSync, readFileSync, readdirSync } from 'node:fs'

const org = 'sparkfi-xyz'
const repo = org + '/sparkfi-projects'
const title = 'SparkFi Project Registry'
const gh = (...args) =>
  JSON.parse(execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 }))
function graphql(query, variables = {}) {
  const result = JSON.parse(
    execFileSync('gh', ['api', 'graphql', '--input', '-'], {
      input: JSON.stringify({ query, variables }),
      encoding: 'utf8',
    }),
  )
  if (result.errors) throw new Error(JSON.stringify(result.errors))
  return result.data
}
function mutate(name, input, selection = 'clientMutationId') {
  const type = name[0].toUpperCase() + name.slice(1) + 'Input'
  return graphql('mutation($input:' + type + '!){' + name + '(input:$input){' + selection + '}}', { input })[
    name
  ]
}
const mode = process.argv[2]
if (!['setup', 'sync'].includes(mode)) throw new Error('Use setup or sync')
const projects = gh('project', 'list', '--owner', org, '--limit', '1000', '--format', 'json', '--closed')
const matches = projects.projects.filter((p) => p.title === title)
if (matches.length > 1 || matches[0]?.closed) throw new Error('Review conflicting or archived projects')
let projectId = matches[0]?.id
if (!projectId && mode === 'setup') {
  const { organization, repository } = graphql(
    '{organization(login:"sparkfi-xyz"){id} repository(owner:"sparkfi-xyz",name:"sparkfi-projects"){id}}',
  )
  projectId = mutate(
    'createProjectV2',
    { ownerId: organization.id, repositoryId: repository.id, title },
    'projectV2{id}',
  ).projectV2.id
  mutate('updateProjectV2', {
    projectId,
    public: false,
    shortDescription: 'SparkFi application review. Only merged records on main are registered.',
  })
}
if (!projectId) throw new Error('Private registry board missing')
function details() {
  return graphql(
    `
      query ($id: ID!) {
        node(id: $id) {
          ... on ProjectV2 {
            url
            public
            views(first: 40) {
              nodes {
                name
                layout
              }
            }
            fields(first: 70) {
              nodes {
                ... on ProjectV2FieldCommon {
                  id
                  name
                }
                ... on ProjectV2SingleSelectField {
                  options {
                    id
                    name
                    color
                    description
                  }
                }
              }
            }
          }
        }
      }
    `,
    { id: projectId },
  ).node
}
let board = details()
if (board.public) throw new Error('Expected private registry board')
console.log(board.url)
const statuses = [
  'Submitted',
  'Reviewing',
  'Changes Requested',
  'Approved',
  'Registered',
  'Rejected',
  'Closed',
]
const definitions = {
  Status: statuses,
  Symbol: 'TEXT',
  Category: ['DeFi', 'Infrastructure', 'AI', 'Gaming', 'Social', 'NFT', 'Other'],
  Priority: ['High', 'Normal', 'Low'],
  'Risk Level': ['Low', 'Medium', 'High'],
  'Apply Date': 'DATE',
  'Review Date': 'DATE',
  'Launch Date': 'DATE',
  Network: ['Testnet', 'Mainnet'],
  Version: 'TEXT',
}
const field = (name) => board.fields.nodes.find((f) => f?.name === name)
if (mode === 'setup') {
  for (const [name, kind] of Object.entries(definitions)) {
    const prior = field(name)
    if (prior && name !== 'Status') continue
    const singleSelectOptions = Array.isArray(kind)
      ? kind.map(
          (v, i) =>
            prior?.options.find((o) => o.name === v) ?? {
              name: v,
              color: ['GRAY', 'BLUE', 'YELLOW', 'PURPLE', 'GREEN', 'RED', 'GRAY'][i % 7],
              description: v,
            },
        )
      : undefined
    if (!prior)
      mutate('createProjectV2Field', {
        projectId,
        name,
        dataType: singleSelectOptions ? 'SINGLE_SELECT' : kind,
        singleSelectOptions,
      })
    else if (!kind.every((v) => prior.options.some((o) => o.name === v))) {
      const unused = prior.options.filter((o) => !kind.includes(o.name))
      mutate('updateProjectV2Field', {
        fieldId: prior.id,
        singleSelectOptions: [...singleSelectOptions, ...unused],
      })
    }
  }
  board = details()
  for (const [name, layout] of [
    ['Application review', 'BOARD_LAYOUT'],
    ['Project register', 'TABLE_LAYOUT'],
  ]) {
    if (!board.views.nodes.some((v) => v.name === name))
      mutate('createProjectV2View', { projectId, name, layout })
  }
  console.log(details().views.nodes)
} else {
  const number = process.argv[3]
  if (!/^[1-9]\d*$/.test(number)) throw new Error('Issue number required')
  const issue = gh('api', 'repos/' + repo + '/issues/' + number)
  if (issue.pull_request || !issue.title.startsWith('[Project]')) throw new Error('Not an application')
  const { item } = mutate('addProjectV2ItemById', { projectId, contentId: issue.node_id }, 'item{id}')
  function put(name, type, value) {
    const f = field(name)
    if (type === 'singleSelectOptionId') value = f.options.find((o) => o.name === value).id
    mutate('updateProjectV2ItemFieldValue', {
      projectId,
      itemId: item.id,
      fieldId: f.id,
      value: { [type]: value },
    })
  }
  put('Apply Date', 'date', issue.created_at.slice(0, 10))
  let p
  try {
    p = parseIssue({ ...issue, state: 'open' })
  } catch {
    /* malformed submissions need changes */
  }
  const registered =
    existsSync('projects') &&
    readdirSync('projects')
      .filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(readFileSync('projects/' + f)))
      .find((record) => record.source.issue === issue.number)
  const snapshot = registered || p
  if (snapshot) {
    put('Symbol', 'text', snapshot.symbol)
    put('Category', 'singleSelectOptionId', snapshot.category || 'Other')
  }
  const labels = issue.labels.map((l) => l.name)
  const status = registered
    ? 'Registered'
    : issue.state === 'closed'
      ? labels.includes('rejected')
        ? 'Rejected'
        : 'Closed'
      : !p || labels.includes('changes-requested')
        ? 'Changes Requested'
        : labels.includes('approved')
          ? 'Approved'
          : issue.assignees.length
            ? 'Reviewing'
            : 'Submitted'
  put('Status', 'singleSelectOptionId', status)
}
