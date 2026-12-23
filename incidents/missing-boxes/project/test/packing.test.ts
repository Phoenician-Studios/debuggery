import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestDepot, subscriber } from '../support/testDepot.ts';

const thursday = '2026-10-08';

test('puts each box on the van that goes there', () => {
  const { makeList, packingList } = openTestDepot([
    subscriber('S-1', { neighborhood: 'Northside' }),
    subscriber('S-2', { neighborhood: 'Eastgate', box: 'large' }),
  ]);
  makeList(thursday);
  assert.deepEqual(
    packingList.forDay(thursday).map(({ box, van }) => [box, van]),
    [
      ['small', 'north van'],
      ['large', 'east van'],
    ],
  );
});

test('only packs the boxes for that day', () => {
  const { makeList, packingList } = openTestDepot([subscriber('S-1', { weekday: 'Fri' })]);
  makeList(thursday);
  assert.deepEqual(packingList.forDay(thursday), []);
});

test('skips a customer who is on a break, and packs the next one', () => {
  const { makeList, packingList } = openTestDepot([
    subscriber('S-1', { pausedUntil: '2026-10-15' }),
    subscriber('S-2', { pausedUntil: '2026-10-08' }),
  ]);
  makeList(thursday);
  assert.deepEqual(
    packingList.forDay(thursday).map(({ subscriptionId }) => subscriptionId),
    ['S-2'],
  );
});

test('leaves out a box when no van goes there', () => {
  const { makeList, packingList } = openTestDepot([
    subscriber('S-1', { neighborhood: 'Old Mill' }),
  ]);
  makeList(thursday);
  assert.deepEqual(packingList.forDay(thursday), []);
});

test('says when the label printer runs out of paper', () => {
  const { makeList, printLabels, printer, lines } = openTestDepot([
    subscriber('S-1'),
    subscriber('S-2'),
  ]);
  makeList(thursday);
  printer.paper = 1;
  printLabels(thursday);
  assert.equal(lines.at(-1)?.message, 'label printer out of paper');
});
