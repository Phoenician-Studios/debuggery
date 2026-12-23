export type FetchMany<T> = (ids: readonly string[]) => Promise<ReadonlyMap<string, T>>;

interface Group<T> {
  ids: Set<string>;
  found: Promise<ReadonlyMap<string, T>>;
}

export function createLoader<T>(fetchMany: FetchMany<T>): (id: string) => Promise<T> {
  let group: Group<T> | null = null;

  function startGroup(): Group<T> {
    const ids = new Set<string>();
    // Runs after the current code, so calls made right behind this one can still join.
    const found = Promise.resolve().then(() => {
      group = null;
      return fetchMany([...ids]);
    });
    return { ids, found };
  }

  return async (id) => {
    group ??= startGroup();
    group.ids.add(id);
    const found = await group.found;
    if (!found.has(id)) throw new Error(`Nothing found for ${id}`);
    return found.get(id) as T;
  };
}
