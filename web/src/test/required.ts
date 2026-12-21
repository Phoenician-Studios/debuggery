/** Unwraps a value a test depends on, failing loudly with a reason if it's missing. */
export function required<T>(value: T | undefined | null, what: string): T {
  if (value === undefined || value === null) throw new Error(`Test setup: missing ${what}`);
  return value;
}
