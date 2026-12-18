// Historic staging symbols and pre-isolation smoke checks never belong in the public directory.
export const fixtureSymbol = (symbol) =>
  /^ZZ(?:CHECK|SYNC|FORM|BEACON|COMPASS|RELAY|DIRECT|PULSE|PROOF|UNISAT)$/i.test(symbol)
export const excluded = (issue) =>
  fixtureSymbol(issue.title.trim().replace(/^\[Project\]\s*/i, '')) ||
  /· Test Only\s*$/im.test(issue.body || '')
