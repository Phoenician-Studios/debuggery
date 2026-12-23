let finished: { result: unknown } | null = null;

export function once<T>(setup: () => T): () => T {
  return () => {
    finished ??= { result: setup() };
    return finished.result as T;
  };
}
