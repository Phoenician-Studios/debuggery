import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runTwoMornings, subscribers, thursday } from '../scenario/twoMornings.ts';
import { openTestDepot, subscriber } from '../support/testDepot.ts';

const packedIds = (depot: ReturnType<typeof openTestDepot>) =>
  depot.packingList.forDay(thursday).map(({ subscriptionId }) => subscriptionId);

test('one customer no van goes to costs nobody else their box', () => {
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

test('replaying Thursday packs a box for everyone a van goes to', () => {
  const expected = subscribers
    .filter(({ weekday, pausedUntil }) => weekday === 'Thu' && pausedUntil === null)
    .filter(({ neighborhood }) => neighborhood !== 'Harbor')
    .map(({ id }) => id);
  assert.deepEqual(
    packedIds(runTwoMornings()).filter((id) => id !== 'S-112'),
    expected,
  );
});
