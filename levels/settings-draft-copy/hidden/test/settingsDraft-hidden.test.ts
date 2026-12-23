import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startEditing, type Settings } from '../src/settingsDraft.ts';

function savedSettings(): Settings {
  return {
    displayName: 'Tomas Reyes',
    notifications: { email: false, sms: true },
    mutedThreads: ['thread-41'],
    lastChanged: new Date('2026-10-15T18:00:00Z'),
  };
}

test('muting a thread in a draft leaves the saved list alone', () => {
  const saved = savedSettings();
  startEditing(saved).mutedThreads.push('thread-77');
  assert.deepEqual(saved.mutedThreads, ['thread-41']);
});

test('renaming in a draft leaves the saved name alone', () => {
  const saved = savedSettings();
  startEditing(saved).displayName = 'T. Reyes';
  assert.equal(saved.displayName, 'Tomas Reyes');
});

test('the draft starts with the same values as the saved settings', () => {
  const saved = savedSettings();
  assert.deepEqual(startEditing(saved), saved);
});

test('the draft keeps lastChanged as a Date the screen can format', () => {
  const draft = startEditing(savedSettings());
  assert.ok(draft.lastChanged instanceof Date);
  assert.equal(draft.lastChanged.getUTCHours(), 18);
});

test('the draft can be edited, which Save relies on', () => {
  const draft = startEditing(savedSettings());
  draft.notifications.sms = false;
  assert.equal(draft.notifications.sms, false);
});
