export type Settings = { [key: string]: unknown };

function isGroup(value: unknown): value is Settings {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function mergeSettings(defaults: Settings, changes: Settings): Settings {
  for (const [key, change] of Object.entries(changes)) {
    if (key === '__proto__') continue;
    const current = defaults[key];
    defaults[key] = isGroup(current) && isGroup(change) ? mergeSettings(current, change) : change;
  }
  return defaults;
}
