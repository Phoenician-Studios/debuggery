export type Settings = { [key: string]: unknown };

function isGroup(value: unknown): value is Settings {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mergeSettings(defaults: Settings, changes: Settings): Settings {
  const merged = structuredClone(defaults);
  for (const [key, change] of Object.entries(changes)) {
    if (key === '__proto__') continue;
    if (isGroup(change)) {
      const current = merged[key];
      merged[key] = mergeSettings(isGroup(current) ? current : {}, change);
    } else {
      merged[key] = structuredClone(change);
    }
  }
  return merged;
}
