export type FetchMany<T> = (ids: readonly string[]) => Promise<ReadonlyMap<string, T>>;

export function createLoader<T>(fetchMany: FetchMany<T>): (id: string) => Promise<T> {
  let group: { ids: string[]; found: Promise<ReadonlyMap<string, T>> } | null = null;

  function startGroup() {
    const ids: string[] = [];
    const found = Promise.resolve().then(() => {
      group = null;
      return fetchMany(ids);
    });
    return { ids, found };
  }

  return async (id) => {
    group ??= startGroup();
    group.ids.push(id);
    const found = await group.found;
    if (!found.has(id)) throw new Error(`Nothing found for ${id}`);
    return found.get(id) as T;
  };
}
