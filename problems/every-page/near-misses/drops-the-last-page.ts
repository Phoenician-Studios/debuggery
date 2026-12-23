export interface Page<T> {
  items: T[];
  nextCursor: number | null;
}

export async function fetchAll<T>(
  fetchPage: (cursor: number | null) => Promise<Page<T>>,
  maxPages: number,
): Promise<T[]> {
  const items: T[] = [];
  let page = await fetchPage(null);
  let pages = 1;
  while (page.nextCursor !== null) {
    if (pages >= maxPages) throw new Error('Too many pages');
    items.push(...page.items);
    page = await fetchPage(page.nextCursor);
    pages += 1;
  }
  return items;
}
