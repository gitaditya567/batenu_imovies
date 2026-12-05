export function getPagination(query, { defaultLimit = 12, maxLimit = 48 } = {}) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(maxLimit, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

export function paginationMeta(total, { page, limit }) {
  return { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) };
}
