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
  const draft = { ...saved }; // @fault
  // @probe shared "draft shares notifications with saved": draft.notifications === saved.notifications
  return draft;
}
