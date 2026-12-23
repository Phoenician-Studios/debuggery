export interface Page<T> {
  items: T[];
  nextCursor: number | null;
}

export async function fetchAll<T>(
  fetchPage: (cursor: number | null) => Promise<Page<T>>,
  maxPages: number,
): Promise<T[]> {
  throw new Error('Not written yet');
}
