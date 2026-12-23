export type Settings = { [key: string]: unknown };

function isGroup(value: unknown): value is Settings {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mergeSettings(defaults: Settings, changes: Settings): Settings {
  const merged = structuredClone(defaults);
  for (const [key, change] of Object.entries(changes)) {
    const current = merged[key];
    merged[key] =
      isGroup(current) && isGroup(change)
        ? mergeSettings(current, change)
        : structuredClone(change);
  }
  return merged;
}
