export type FetchMany<T> = (ids: readonly string[]) => Promise<ReadonlyMap<string, T>>;

export function createLoader<T>(fetchMany: FetchMany<T>): (id: string) => Promise<T> {
  let group: { ids: Set<string>; found: Promise<ReadonlyMap<string, T>> } | null = null;

  function startGroup() {
    const ids = new Set<string>();
    const found = Promise.resolve().then(async () => {
      group = null;
      const answers = await fetchMany([...ids]);
      for (const id of ids) {
        if (!answers.has(id)) throw new Error(`Nothing found for ${id}`);
      }
      return answers;
    });
    return { ids, found };
  }

  return async (id) => {
    group ??= startGroup();
    group.ids.add(id);
    return (await group.found).get(id) as T;
  };
}
