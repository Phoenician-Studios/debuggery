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

  for (let pages = 0; pages < maxPages; pages += 1) {
    const page: Page<T> = await fetchPage(cursor);
    items.push(...page.items);
    if (page.nextCursor === null) return items;
    cursor = page.nextCursor;
  }
  throw new Error(`There were still more results after ${maxPages} pages`);
}
