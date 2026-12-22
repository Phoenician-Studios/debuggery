/**
 * Splits search results into pages for the product grid.
 * Pages are numbered from 1, the way they appear in the URL (?page=2).
 */
export function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1; // @fault
  // @probe range "start and end": { page, start, end }
  const pageItems = items.slice(start, end);
  // @probe shown "items on this page": pageItems.map((item) => item.id)
  return {
    page,
    totalPages: Math.ceil(items.length / pageSize),
    items: pageItems,
  };
}
