/**
 * Wraps a pure function so repeat calls with the same arguments return the
 * saved result instead of doing the work again.
 */
export function memoize<Args extends unknown[], Result>(
  fn: (...args: Args) => Result,
): (...args: Args) => Result {
  const results = new Map<string, Result>();
  return (...args: Args): Result => {
    const key = args.join(','); // @fault
    // @probe key "cache key": key
    if (results.has(key)) return results.get(key) as Result;
    const result = fn(...args);
    results.set(key, result);
    return result;
  };
}
