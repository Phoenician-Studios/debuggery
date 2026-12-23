import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendReminders } from '../src/reminders.js';

const appointments = (count) =>
  Array.from({ length: count }, (_, index) => ({ id: `apt-${index + 1}`, email: `patient${index + 1}@example.com` }));

test('the job reports how many were sent and how many failed', async () => {
  const failing = new Set(['patient2@example.com', 'patient5@example.com']);
  const result = await sendReminders(
    appointments(6),
    async ({ email }) => {
      if (failing.has(email)) throw new Error('rejected by mail server');
    },
    async () => {},
  );

  assert.deepEqual(result, { sent: 4, failed: 2 });
});

test('the first address failing does not cost everyone after it their reminder', async () => {
  const emailed = [];
  const reminded = [];
  await sendReminders(
    appointments(4),
    async ({ id, email }) => {
      if (id === 'apt-1') throw new Error('mailbox full');
      emailed.push(email);
    },
    async (ids) => {
      reminded.push(...ids);
    },
  );

  assert.deepEqual(emailed, ['patient2@example.com', 'patient3@example.com', 'patient4@example.com']);
  assert.deepEqual(reminded, ['apt-2', 'apt-3', 'apt-4']);
});

test('reminders go out together rather than one after another', async () => {
  let inFlight = 0;
  let mostAtOnce = 0;
  await sendReminders(
    appointments(5),
    async () => {
      inFlight += 1;
      mostAtOnce = Math.max(mostAtOnce, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 2));
      inFlight -= 1;
    },
    async () => {},
  );

  assert.equal(mostAtOnce, 5);
});

test('when every send fails, nobody is recorded as reminded', async () => {
  const reminded = [];
  const result = await sendReminders(
    appointments(3),
    async () => {
      throw new Error('mail provider down');
    },
    async (ids) => {
      reminded.push(...ids);
    },
  );

  assert.deepEqual(reminded, []);
  assert.deepEqual(result, { sent: 0, failed: 3 });
});

test('a quiet hour with nothing due still works', async () => {
  const result = await sendReminders([], async () => {}, async () => {});
  assert.deepEqual(result, { sent: 0, failed: 0 });
});
