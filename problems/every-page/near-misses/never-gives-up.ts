export interface Page<T> {
  items: T[];
  nextCursor: number | null;
}

export async function fetchAll<T>(
  fetchPage: (cursor: number | null) => Promise<Page<T>>,
): Promise<T[]> {
  const items: T[] = [];
  let cursor: number | null = null;
  do {
    const page: Page<T> = await fetchPage(cursor);
    items.push(...page.items);
    cursor = page.nextCursor;
  } while (cursor !== null);
  return items;
}
