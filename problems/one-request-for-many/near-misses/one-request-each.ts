export type FetchMany<T> = (ids: readonly string[]) => Promise<ReadonlyMap<string, T>>;

export function createLoader<T>(fetchMany: FetchMany<T>): (id: string) => Promise<T> {
  return async (id) => {
    const found = await fetchMany([id]);
    if (!found.has(id)) throw new Error(`Nothing found for ${id}`);
    return found.get(id) as T;
  };
}
