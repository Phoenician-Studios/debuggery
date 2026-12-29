import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Mailer } from '../src/officeNotice.ts';
import { receiveQuestion, runHourly, type Site } from '../src/site.ts';
import { openStore } from '../support/openStore.ts';

function openSite() {
  const subjects: string[] = [];
  const site: Site = {
    questions: openStore(),
    spamFilter: { isSpam: async () => false },
    mailer: { send: async ({ subject }) => void subjects.push(subject) },
    officeAddress: 'office@music.example',
  };
  return { site, subjects };
}

const ask = (site: Site, text: string, time: string) =>
  receiveQuestion(site, text, new Date(`2027-02-01T${time}Z`));

test('an email counts a question that took longer to check for spam than a later one', async () => {
  const { site, subjects } = openSite();
  const check = Promise.withResolvers<boolean>();
  const slowSite = { ...site, spamFilter: { isSpam: () => check.promise } };
  const slow = ask(slowSite, 'Sent first, saved last', '10:42:58');
  await ask(site, 'Sent last, saved first', '10:42:59');
  await runHourly(site);
  check.resolve(false);
  await slow;

  assert.equal(site.questions.listOpen().length, 2);
  await runHourly(site);
  assert.deepEqual(subjects, ['1 new question', '1 new question']);
});

test('a question that arrives while the email is being sent is in the next one', async () => {
  const { site, subjects } = openSite();
  await ask(site, 'Before', '10:05:00');
  const mailer: Mailer = {
    async send(email) {
      await ask(site, 'Meanwhile', '10:43:01');
      await site.mailer.send(email);
    },
  };
  await runHourly({ ...site, mailer });
  await runHourly(site);
  await runHourly(site);
  assert.deepEqual(subjects, ['1 new question', '1 new question']);
});

test('no email goes out while every question has been counted', async () => {
  const { site, subjects } = openSite();
  assert.deepEqual(await runHourly(site), { newQuestions: 0, isSent: false });
  await ask(site, 'Only one', '10:05:00');
  assert.deepEqual(await runHourly(site), { newQuestions: 1, isSent: true });
  assert.deepEqual(await runHourly(site), { newQuestions: 0, isSent: false });
  assert.deepEqual(subjects, ['1 new question']);
});

test('a refused email says why, without the address', async () => {
  const { site } = openSite();
  await ask(site, 'First', '10:05:00');
  const failWith = (error: unknown) =>
    runHourly({ ...site, mailer: { send: () => Promise.reject(error) } });
  const refusal = Object.assign(new Error('office@music.example is blocked'), { code: 'BLOCKED' });
  await assert.rejects(failWith(refusal), { message: "The email wasn't sent: BLOCKED" });
  await assert.rejects(failWith(new TypeError('office@music.example')), {
    message: "The email wasn't sent: TypeError",
  });
});

test('questions are counted again after an email that failed', async () => {
  const { site, subjects } = openSite();
  await ask(site, 'First', '10:05:00');
  await assert.rejects(runHourly({ ...site, mailer: { send: () => Promise.reject(new Error()) } }));
  await ask(site, 'Second', '10:50:00');
  await runHourly(site);
  assert.deepEqual(subjects, ['2 new questions']);
});
