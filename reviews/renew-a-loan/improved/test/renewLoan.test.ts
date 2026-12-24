import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renewLoan } from '../src/renewLoan.ts';
import { openLibrary } from '../support/openLibrary.ts';

const today = '2026-03-10';

/** A drill that Mina has to bring back today, unless the test says otherwise. */
function lend({ dueOn = today, returnedOn = null as string | null, renewals = 0 } = {}) {
  const library = openLibrary();
  library.db
    .prepare(
      'INSERT INTO loans (id, tool_id, member_id, due_on, returned_on, renewals) VALUES (?, ?, ?, ?, ?, ?)',
    )
    .run('loan-1', 'drill', 'mina', dueOn, returnedOn, renewals);
  return library;
}

const fromMina = { loanId: 'loan-1', memberId: 'mina', shownDueOn: today };

test('gives the member two more weeks', () => {
  const { store } = lend();
  const { status, body } = renewLoan(fromMina, { store, today });
  assert.equal(status, 200);
  assert.deepEqual(body, { dueOn: '2026-03-24' });
  assert.equal(store.find('loan-1')?.renewals, 1);
});

test('counts two quick clicks once', () => {
  const { store } = lend();
  renewLoan(fromMina, { store, today });
  const { body } = renewLoan(fromMina, { store, today });
  assert.deepEqual(body, { reason: 'changed' });
  assert.equal(store.find('loan-1')?.renewals, 1);
});

test('says no to a third renewal', () => {
  const { store } = lend({ renewals: 2 });
  assert.deepEqual(renewLoan(fromMina, { store, today }).body, { reason: 'no-renewals-left' });
});

test('says no when the tool is overdue or already back', () => {
  const overdue = lend({ dueOn: '2026-03-09' });
  const late = { ...fromMina, shownDueOn: '2026-03-09' };
  assert.deepEqual(renewLoan(late, { store: overdue.store, today }).body, { reason: 'overdue' });

  const returned = lend({ returnedOn: today });
  assert.deepEqual(renewLoan(fromMina, { store: returned.store, today }).body, {
    reason: 'returned',
  });
});

test("doesn't say whether somebody else's loan exists", () => {
  const { store } = lend();
  const others = renewLoan({ ...fromMina, memberId: 'leo' }, { store, today });
  const missing = renewLoan({ ...fromMina, loanId: 'loan-9' }, { store, today });
  assert.equal(others.status, 404);
  assert.deepEqual(others, missing);
});

test('counts the two weeks from the due date, not from the day of the renewal', () => {
  const { store } = lend({ dueOn: '2026-03-15' });
  const early = { ...fromMina, shownDueOn: '2026-03-15' };
  assert.deepEqual(renewLoan(early, { store, today }).body, { dueOn: '2026-03-29' });
});

test('says no when somebody is waiting for the tool, and only how many', () => {
  const { db, store } = lend();
  db.prepare('INSERT INTO waiting_list (tool_id, name, phone, joined_on) VALUES (?, ?, ?, ?)').run(
    'drill',
    'Ines',
    '555-0142',
    '2026-03-04',
  );
  assert.deepEqual(renewLoan(fromMina, { store, today }).body, {
    reason: 'others-waiting',
    waiting: 1,
  });
  assert.equal(store.find('loan-1')?.dueOn, today);
});
