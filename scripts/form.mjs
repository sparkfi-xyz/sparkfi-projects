const fields = {
  'Project name / 项目名称': 'name',
  'Symbol / 代币代码': 'symbol',
  'Category / 类别': 'category',
  'Description / 项目介绍': 'description',
  'Website / 官网': 'website',
  'Logo URL / 标志链接': 'logo',
  'Whitepaper / 白皮书': 'whitepaper',
  'Risks / 风险披露': 'risk',
  'Confirmation / 确认': 'consent',
}

export function parseForm(body) {
  const values = {}
  const [before, ...sections] = body.replaceAll('\r\n', '\n').split(/^### /m)
  if (before.trim()) throw new Error('Unexpected text before form')
  for (const section of sections) {
    const [label, ...lines] = section.split('\n')
    if (!Object.hasOwn(fields, label) || Object.hasOwn(values, fields[label])) {
      throw new Error('Unexpected or duplicate field')
    }
    const value = lines.join('\n').trim()
    values[fields[label]] = value === '_No response_' ? '' : value
  }
  if (Object.keys(values).length !== Object.keys(fields).length) throw new Error('Incomplete form')
  if (values.consent !== '- [x] I confirm accuracy and consent to publication / 确认资料真实并同意公开')
    throw new Error('Confirmation required')
  delete values.consent
  if (!['DeFi', 'Infrastructure', 'AI', 'Gaming', 'Social', 'NFT', 'Other'].includes(values.category))
    throw new Error('Unknown category')
  return values
}
