export type FetchMany<T> = (ids: readonly string[]) => Promise<ReadonlyMap<string, T>>;

export function createLoader<T>(fetchMany: FetchMany<T>): (id: string) => Promise<T> {
  const ids = new Set<string>();
  let found: Promise<ReadonlyMap<string, T>> | null = null;

  return async (id) => {
    ids.add(id);
    found ??= Promise.resolve().then(() => fetchMany([...ids]));
    const answers = await found;
    if (!answers.has(id)) throw new Error(`Nothing found for ${id}`);
    return answers.get(id) as T;
  };
}
