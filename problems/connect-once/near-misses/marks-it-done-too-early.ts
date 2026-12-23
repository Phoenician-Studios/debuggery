export function once<T>(setup: () => T): () => T {
  let hasRun = false;
  let result: T;
  return () => {
    if (!hasRun) {
      hasRun = true;
      result = setup();
    }
    return result;
  };
}
