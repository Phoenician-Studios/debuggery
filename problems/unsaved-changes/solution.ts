export function hasChanged(saved: unknown, current: unknown): boolean {
  if (Object.is(saved, current)) return false;
  if (!isObject(saved) || !isObject(current)) return true;
  if (saved instanceof Date && current instanceof Date) {
    return saved.getTime() !== current.getTime();
  }
  if (saved instanceof Date || current instanceof Date) return true;
  if (Array.isArray(saved) !== Array.isArray(current)) return true;

  const keys = new Set([...Object.keys(saved), ...Object.keys(current)]);
  return [...keys].some((key) => hasChanged(valueOf(saved, key), valueOf(current, key)));
}

/** What the object itself has under a key. Every object also inherits a few, such as `toString`. */
function valueOf(object: Record<string, unknown>, key: string): unknown {
  return Object.hasOwn(object, key) ? object[key] : undefined;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
