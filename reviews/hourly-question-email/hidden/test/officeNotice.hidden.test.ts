import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Mailer } from '../src/officeNotice.ts';
import { receiveQuestion, runHourly, type Site } from '../src/site.ts';
import { openStore } from '../support/openStore.ts';

function openSite() {
  const subjects: string[] = [];
  const site: Site = {
    questions: openStore(),
    mailer: { send: async ({ subject }) => void subjects.push(subject) },
    officeAddress: 'office@music.example',
  };
  return { site, subjects };
}

const ask = (site: Site, text: string, time: string) =>
  receiveQuestion(site, { text, sentAt: `2027-02-01T${time}.000Z` });

test('every question is counted, in whatever order they arrive', async () => {
  const late = openSite();
  ask(late.site, 'Sent at home', '10:20:00');
  await runHourly(late.site);
  ask(late.site, 'Sent on a train without a connection', '10:05:00');
  await runHourly(late.site);

  const fastClock = openSite();
  ask(fastClock.site, 'From a phone that is hours ahead', '23:59:00');
  await runHourly(fastClock.site);
  ask(fastClock.site, 'From a phone that is right', '10:50:00');
  await runHourly(fastClock.site);

  for (const { subjects } of [late, fastClock]) {
    assert.deepEqual(subjects, ['1 new question', '1 new question']);
  }
});

test('a question that arrives while the email is being sent is in the next one', async () => {
  const { site, subjects } = openSite();
  ask(site, 'Before', '10:05:00');
  const mailer: Mailer = {
    async send(email) {
      ask(site, 'Meanwhile', '10:43:01');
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
  ask(site, 'Only one', '10:05:00');
  assert.deepEqual(await runHourly(site), { newQuestions: 1, isSent: true });
  assert.deepEqual(await runHourly(site), { newQuestions: 0, isSent: false });
  assert.deepEqual(subjects, ['1 new question']);
});

test('a refused email says why, without the address', async () => {
  const { site } = openSite();
  ask(site, 'First', '10:05:00');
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
  ask(site, 'First', '10:05:00');
  await assert.rejects(runHourly({ ...site, mailer: { send: () => Promise.reject(new Error()) } }));
  ask(site, 'Second', '10:50:00');
  await runHourly(site);
  assert.deepEqual(subjects, ['2 new questions']);
});
