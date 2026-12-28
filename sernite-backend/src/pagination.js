export function parseListOptions(query = {}) {
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 10);
  const search = typeof query.q === 'string' ? query.q.trim().slice(0, 100) : '';
  const status = typeof query.status === 'string' ? query.status.trim().toLowerCase() : '';

  if (!Number.isSafeInteger(page) || page < 1) {
    throw Object.assign(new Error('Page must be a positive integer'), { status: 400 });
  }
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 100) {
    throw Object.assign(new Error('Limit must be between 1 and 100'), { status: 400 });
  }

  return { page, limit, skip: (page - 1) * limit, search, status };
}

export function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function buildListFilter({ base = {}, fields = [], statuses = [], kind = '' }, options) {
  const result = { ...base };
  if (options.status) {
    if (statuses.length) {
      if (!statuses.includes(options.status)) throw Object.assign(new Error('Invalid status filter'), { status: 400 });
      result.status = options.status;
    } else if (kind === 'blog' && ['published', 'draft'].includes(options.status)) {
      result.published = options.status === 'published';
    } else if (kind === 'project' && ['featured', 'standard', 'draft'].includes(options.status)) {
      if (options.status === 'draft') result.published = false;
      else {
        result.featured = options.status === 'featured';
        result.$and = [...(result.$and || []), { $or: [{ published: true }, { published: { $exists: false } }] }];
      }
    } else if (kind === 'career' && ['open', 'closed'].includes(options.status)) {
      result.open = options.status === 'open';
    } else {
      throw Object.assign(new Error('Invalid status filter'), { status: 400 });
    }
  }
  if (options.search && fields.length) {
    const search = new RegExp(escapeRegex(options.search), 'i');
    result.$and = [...(result.$and || []), { $or: fields.map((field) => ({ [field]: search })) }];
  }
  return result;
}
