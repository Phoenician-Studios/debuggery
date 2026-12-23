import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newAccountSettings, setQuietHours, turnOffEmail } from '../src/settings.js';

test('changing quiet hours for one account leaves new accounts on the default', () => {
  setQuietHours(newAccountSettings(), '20:00', '09:00');
  assert.deepEqual(newAccountSettings().quietHours, { start: '22:00', end: '07:00' });
});

test('two accounts can be changed independently', () => {
  const night = newAccountSettings();
  const day = newAccountSettings();
  turnOffEmail(night);
  setQuietHours(night, '23:00', '06:00');
  assert.equal(day.notifications.email, true);
  assert.equal(day.quietHours.start, '22:00');
});

test('new accounts start with every default', () => {
  assert.deepEqual(newAccountSettings(), {
    theme: 'light',
    notifications: { email: true, sms: false },
    quietHours: { start: '22:00', end: '07:00' },
  });
});
