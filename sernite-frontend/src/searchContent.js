export function searchLocalContent(query, records) {
  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery.length < 2) return [];
  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  return records.filter((record) => {
    const searchableText = `${record.title || ''} ${record.searchableText || ''}`.toLowerCase();
    return terms.every((term) => searchableText.includes(term));
  });
}
