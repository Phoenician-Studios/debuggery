import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runTwoMornings, subscribers, thursday } from '../scenario/twoMornings.ts';
import { openTestDepot, subscriber } from '../support/testDepot.ts';

const packedIds = (depot: ReturnType<typeof openTestDepot>) =>
  depot.packingList.forDay(thursday).map(({ subscriptionId }) => subscriptionId);

test('when no van goes to one customer, everyone else still gets a box', () => {
  const depot = openTestDepot([
    subscriber('S-1'),
    subscriber('S-2', { neighborhood: 'Old Mill' }),
    subscriber('S-3'),
  ]);
  depot.makeList(thursday);
  assert.deepEqual(packedIds(depot), ['S-1', 'S-3']);
});

test('the office is told about a customer no van goes to', () => {
  const depot = openTestDepot([subscriber('S-1', { neighborhood: 'Old Mill' })]);
  depot.makeList(thursday);
  assert.deepEqual(packedIds(depot), []);
  assert.equal(depot.officeNotes.forDay(thursday).length, 1);
});

test('in a replay of Thursday, everyone a van goes to gets a box', () => {
  const expected = subscribers
    .filter(({ weekday, pausedUntil }) => weekday === 'Thu' && pausedUntil === null)
    .filter(({ neighborhood }) => neighborhood !== 'Harbor')
    .map(({ id }) => id);
  assert.deepEqual(
    packedIds(runTwoMornings()).filter((id) => id !== 'S-112'),
    expected,
  );
});
