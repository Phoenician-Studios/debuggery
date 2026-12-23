export function hasChanged(saved: unknown, current: unknown): boolean {
  if (Object.is(saved, current)) return false;
  if (!isObject(saved) || !isObject(current)) return true;
  if (saved instanceof Date && current instanceof Date) {
    return saved.getTime() !== current.getTime();
  }
  if (Array.isArray(saved) !== Array.isArray(current)) return true;
  return Object.keys(saved).some((key) => hasChanged(saved[key], current[key]));
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
