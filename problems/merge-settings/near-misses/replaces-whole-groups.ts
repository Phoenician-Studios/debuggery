export type Settings = { [key: string]: unknown };

export function mergeSettings(defaults: Settings, changes: Settings): Settings {
  return structuredClone({ ...defaults, ...changes });
}
