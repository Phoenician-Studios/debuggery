export type Settings = { [key: string]: unknown };

function isObject(value: unknown): value is Settings {
  return typeof value === 'object' && value !== null;
}

export function mergeSettings(defaults: Settings, changes: Settings): Settings {
  const merged = structuredClone(defaults);
  for (const [key, change] of Object.entries(changes)) {
    if (key === '__proto__') continue;
    const current = merged[key];
    if (isObject(current) && isObject(change)) {
      const both = mergeSettings(current, change);
      merged[key] = Array.isArray(change) ? Object.values(both) : both;
    } else {
      merged[key] = structuredClone(change);
    }
  }
  return merged;
}
