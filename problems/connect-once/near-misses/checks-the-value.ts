export function once<T>(setup: () => T): () => T {
  let result: T | undefined;
  return () => {
    if (result === undefined) result = setup();
    return result;
  };
}
