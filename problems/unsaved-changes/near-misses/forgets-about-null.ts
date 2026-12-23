export function hasChanged(saved: unknown, current: unknown): boolean {
  if (Object.is(saved, current)) return false;
  if (typeof saved !== 'object' || typeof current !== 'object') return true;
  if (saved instanceof Date && current instanceof Date) {
    return saved.getTime() !== current.getTime();
  }
  const before = saved as Record<string, unknown>;
  const now = current as Record<string, unknown>;
  if (Array.isArray(before) !== Array.isArray(now)) return true;
  const keys = new Set([...Object.keys(before), ...Object.keys(now)]);
  return [...keys].some((key) => hasChanged(before[key], now[key]));
}
