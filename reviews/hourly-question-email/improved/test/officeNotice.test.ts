import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Email } from '../src/officeNotice.ts';
import { receiveQuestion, runHourly, type Site } from '../src/site.ts';
import { openStore } from '../support/openStore.ts';

const officeAddress = 'office@music.example';

/** A site with an empty mailbox that keeps what it's given. */
function openSite() {
  const emails: Email[] = [];
  const site: Site = {
    questions: openStore(),
    spamFilter: { isSpam: async () => false },
    mailer: { send: async (email) => void emails.push(email) },
    officeAddress,
  };
  return { site, emails, subjects: () => emails.map(({ subject }) => subject) };
}

const ask = (site: Site, text: string, time: string) =>
  receiveQuestion(site, text, new Date(`2027-02-01T${time}Z`));

test('says how many questions arrived and where to read them, and nothing they say', async () => {
  const { site, emails } = openSite();
  await ask(site, 'Do you teach the cello?', '10:05:00');
  await ask(site, 'Can my son move to Tuesdays?', '10:20:00');
  await runHourly(site);

  assert.equal(emails.length, 1);
  assert.equal(emails[0]?.to, officeAddress);
  assert.equal(emails[0]?.subject, '2 new questions');
  assert.match(emails[0]?.text ?? '', /https:\/\/music\.example\/office\/questions/);
  assert.doesNotMatch(JSON.stringify(emails), /cello|Tuesdays/);
});

test('stays quiet until something arrives, and never counts a question twice', async () => {
  const { site, subjects } = openSite();
  await runHourly(site);
  assert.deepEqual(subjects(), []);

  await ask(site, 'First', '10:05:00');
  await runHourly(site);
  await runHourly(site);
  assert.deepEqual(subjects(), ['1 new question']);

  await ask(site, 'Second', '12:05:00');
  await ask(site, 'Third', '12:06:00');
  await runHourly(site);
  assert.deepEqual(subjects(), ['1 new question', '2 new questions']);
});

test('leaves out what the office has answered already', async () => {
  const { site, subjects } = openSite();
  await ask(site, 'Answered', '10:05:00');
  for (const { id } of site.questions.listOpen()) site.questions.markAnswered(id);
  await runHourly(site);
  assert.deepEqual(subjects(), []);
});

test('fails without naming the address, and tries again an hour later', async () => {
  const { site, subjects } = openSite();
  await ask(site, 'First', '10:05:00');
  const refusal = Object.assign(new Error(`${officeAddress} isn't confirmed`), {
    code: 'RECIPIENT_NOT_ALLOWED',
  });
  const refusing = { ...site, mailer: { send: () => Promise.reject(refusal) } };
  await assert.rejects(runHourly(refusing), {
    message: "The email wasn't sent: RECIPIENT_NOT_ALLOWED",
  });

  await runHourly(site);
  assert.deepEqual(subjects(), ['1 new question']);
});

test('sends nothing while no address is set, and forgets nothing either', async () => {
  const { site, subjects } = openSite();
  await ask(site, 'First', '10:05:00');
  const { questions, spamFilter, mailer } = site;
  assert.deepEqual(await runHourly({ questions, spamFilter, mailer }), {
    newQuestions: 1,
    isSent: false,
  });
  assert.deepEqual(subjects(), []);

  await runHourly(site);
  assert.deepEqual(subjects(), ['1 new question']);
});

test('counts a question that was sent before the others and saved after them', async () => {
  const { site, subjects } = openSite();
  let finishCheck = () => {};
  const slowFilter = {
    isSpam: () => new Promise<boolean>((resolve) => (finishCheck = () => resolve(false))),
  };
  const slow = ask({ ...site, spamFilter: slowFilter }, 'First', '10:42:58');
  await ask(site, 'Second', '10:42:59');
  await runHourly(site);
  finishCheck();
  await slow;
  await runHourly(site);
  assert.deepEqual(subjects(), ['1 new question', '1 new question']);
});
