export interface Page<T> {
  items: T[];
  nextCursor: number | null;
}

export async function fetchAll<T>(
  fetchPage: (cursor: number | null) => Promise<Page<T>>,
  maxPages: number,
): Promise<T[]> {
  const items: T[] = [];
  let cursor: number | null = null;
  let pages = 0;
  do {
    if (pages >= maxPages) throw new Error('Too many pages');
    const page: Page<T> = await fetchPage(cursor);
    items.push(...page.items);
    cursor = page.nextCursor;
    pages += 1;
  } while (cursor);
  return items;
}
