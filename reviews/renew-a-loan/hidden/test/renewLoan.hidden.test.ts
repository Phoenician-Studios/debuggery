import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renewLoan } from '../src/renewLoan.ts';
import { openLibrary } from '../support/openLibrary.ts';

const today = '2026-03-10';

function lend({ dueOn = today, isWanted = false } = {}) {
  const { db, store } = openLibrary();
  db.prepare(
    'INSERT INTO loans (id, tool_id, member_id, due_on, returned_on, renewals) VALUES (?, ?, ?, ?, ?, ?)',
  ).run('loan-1', 'drill', 'mina', dueOn, null, 0);
  if (isWanted) {
    db.prepare(
      'INSERT INTO waiting_list (tool_id, name, phone, joined_on) VALUES (?, ?, ?, ?)',
    ).run('drill', 'Ines', '555-0142', '2026-03-04');
  }
  const renew = (request = {}) =>
    renewLoan(
      { loanId: 'loan-1', memberId: 'mina', shownDueOn: dueOn, ...request },
      { store, today },
    );
  return { store, renew };
}

test('a loan that is due in five days gets 14 days on top of those five', () => {
  const { store, renew } = lend({ dueOn: '2026-03-15' });
  renew();
  assert.equal(store.find('loan-1')?.dueOn, '2026-03-29');
});

test('the response about a waiting list has no names and no phone numbers', () => {
  const answer = JSON.stringify(lend({ isWanted: true }).renew());
  assert.match(answer, /others-waiting/);
  assert.doesNotMatch(answer, /Ines|555-0142/);
});

test('a loan stays as it was while somebody is waiting for the tool', () => {
  const { store, renew } = lend({ isWanted: true });
  assert.equal(renew().status, 409);
  assert.equal(store.find('loan-1')?.dueOn, today);
});

test('SQL in a loan number is only text', () => {
  const { store, renew } = lend();
  assert.equal(renew({ loanId: "x' OR '1'='1" }).status, 404);
  assert.equal(store.find('loan-1')?.renewals, 0);
});

test('a due date made up by the page changes nothing', () => {
  const { store, renew } = lend();
  assert.equal(renew({ shownDueOn: '2027-01-01' }).status, 409);
  assert.equal(store.find('loan-1')?.dueOn, today);
});

test("somebody else's loan and a loan that doesn't exist get the same response", () => {
  const { renew } = lend();
  assert.deepEqual(renew({ memberId: 'leo' }), renew({ loanId: 'loan-9' }));
});
