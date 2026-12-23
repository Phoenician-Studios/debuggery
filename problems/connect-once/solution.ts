export function once<T>(setup: () => T): () => T {
  let finished: { result: T } | null = null;

  return () => {
    finished ??= { result: setup() };
    return finished.result;
  };
}
