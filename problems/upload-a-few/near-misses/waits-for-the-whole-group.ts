export async function mapWithLimit<T, R>(
  items: readonly T[],
  limit: number,
  work: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = [];
  for (let start = 0; start < items.length; start += limit) {
    const group = items.slice(start, start + limit);
    results.push(...(await Promise.all(group.map((item) => work(item)))));
  }
  return results;
}
