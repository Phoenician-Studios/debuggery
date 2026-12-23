/**
 * Wraps a pure function so repeat calls with the same arguments return the
 * saved result instead of doing the work again.
 */
export function memoize<Args extends unknown[], Result>(
  fn: (...args: Args) => Result,
): (...args: Args) => Result {
  const results = new Map<string, Result>();
  return (...args: Args): Result => {
    // A pipe can't appear in our values, unlike a comma.
    const key = args.map(String).join('|');
    if (results.has(key)) return results.get(key) as Result;
    const result = fn(...args);
    results.set(key, result);
    return result;
  };
}
