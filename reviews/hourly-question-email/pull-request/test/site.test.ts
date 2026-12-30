import assert from 'node:assert/strict';
import { test } from 'node:test';
import { receiveQuestion } from '../src/site.ts';
import { openStore } from '../support/openStore.ts';

test('keeps a question for the office until it has an answer', () => {
  const questions = openStore();
  const sentAt = '2027-02-01T10:05:00.000Z';
  const site = { questions, mailer: { send: async () => {} } };
  receiveQuestion(site, { text: 'Do you teach the cello?', sentAt });

  const open = questions.listOpen();
  assert.deepEqual(
    open.map(({ text }) => text),
    ['Do you teach the cello?'],
  );
  for (const { id } of open) questions.markAnswered(id);
  assert.deepEqual(questions.listOpen(), []);
});
