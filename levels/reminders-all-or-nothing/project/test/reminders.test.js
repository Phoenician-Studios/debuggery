import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendReminders } from '../src/reminders.js';

test('one bounced address does not stop the others being recorded as reminded', async () => {
  const reminded = [];
  const sendEmail = async ({ email }) => {
    if (email === 'old-address@example.com') throw new Error('mailbox does not exist');
  };

  await sendReminders(
    [
      { id: 'apt-1', email: 'jo.marsh@example.com' },
      { id: 'apt-2', email: 'old-address@example.com' },
      { id: 'apt-3', email: 'sam.reed@example.com' },
    ],
    sendEmail,
    async (ids) => {
      reminded.push(...ids);
    },
  );

  assert.deepEqual(reminded, ['apt-1', 'apt-3']);
});
