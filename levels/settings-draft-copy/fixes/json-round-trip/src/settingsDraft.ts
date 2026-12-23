export interface Settings {
  displayName: string;
  notifications: { email: boolean; sms: boolean };
  mutedThreads: string[];
  lastChanged: Date;
}

/**
 * The settings screen edits a draft. Save writes the draft back; Cancel throws
 * it away, so the saved settings must not change until Save is pressed.
 */
export function startEditing(saved: Settings): Settings {
  const draft = JSON.parse(JSON.stringify(saved)) as Settings;
  return draft;
}
