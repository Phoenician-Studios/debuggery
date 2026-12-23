export type FetchMany<T> = (ids: readonly string[]) => Promise<ReadonlyMap<string, T>>;

export function createLoader<T>(fetchMany: FetchMany<T>): (id: string) => Promise<T> {
  throw new Error('Not written yet');
}
