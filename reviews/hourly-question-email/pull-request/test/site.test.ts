import assert from 'node:assert/strict';
import { test } from 'node:test';
import { receiveQuestion } from '../src/site.ts';
import { openStore } from '../support/openStore.ts';

test('keeps a question for the office, and drops spam', async () => {
  const questions = openStore();
  const spamFilter = { isSpam: async (text: string) => text.includes('casino') };
  const site = { questions, spamFilter, mailer: { send: async () => {} } };
  await receiveQuestion(site, 'Do you teach the cello?', new Date('2027-02-01T10:05:00Z'));
  await receiveQuestion(site, 'Best casino in town', new Date('2027-02-01T10:06:00Z'));

  const open = questions.listOpen();
  assert.deepEqual(
    open.map(({ text }) => text),
    ['Do you teach the cello?'],
  );
  for (const { id } of open) questions.markAnswered(id);
  assert.deepEqual(questions.listOpen(), []);
});
