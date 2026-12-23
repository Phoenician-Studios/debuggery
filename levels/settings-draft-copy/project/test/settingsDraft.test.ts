import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startEditing, type Settings } from '../src/settingsDraft.ts';

test('turning off email in a draft and pressing Cancel leaves email on', () => {
  const saved: Settings = {
    displayName: 'Ines Varga',
    notifications: { email: true, sms: false },
    mutedThreads: [],
    lastChanged: new Date('2026-11-02T09:30:00Z'),
  };

  const draft = startEditing(saved);
  draft.notifications.email = false;
  // Cancel: the draft is dropped.

  assert.equal(saved.notifications.email, true);
});
