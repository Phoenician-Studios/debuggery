import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalPayments } from './solution.ts';

test('a day without events adds up to zero', () => {
  assert.deepEqual(totalPayments([]), { received: 0, refunded: 0, failed: 0 });
});

test('a refund for part of a charge counts only that part', () => {
  const totals = totalPayments([
    { type: 'charge', id: 'ch_1', amountCents: 4000 },
    { type: 'refund', chargeId: 'ch_1', amountCents: 1500 },
  ]);
  assert.deepEqual(totals, { received: 4000, refunded: 1500, failed: 0 });
});

test('failed charges are counted, and their amounts are left out', () => {
  const totals = totalPayments([
    { type: 'failure', id: 'ch_1', amountCents: 9900, reason: 'card declined' },
    { type: 'failure', id: 'ch_2', amountCents: 100, reason: 'card expired' },
  ]);
  assert.deepEqual(totals, { received: 0, refunded: 0, failed: 2 });
});
