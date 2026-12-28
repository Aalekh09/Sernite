export function isIllustrativeSample(item = {}) {
  const identifier = `${item.title || ''} ${item.name || ''}`.trim().toLowerCase();
  const context = `${item.company || ''} ${item.description || ''}`.toLowerCase();
  return Boolean(item.isDemo)
    || identifier.includes('[sample]')
    || identifier.startsWith('sample reviewer')
    || identifier.startsWith('sample inquiry')
    || context.includes('demo data; not a client endorsement')
    || context.includes('demo listing for preview only')
    || context.includes('illustrative demo project');
}
