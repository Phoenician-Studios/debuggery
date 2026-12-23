import assert from 'node:assert/strict';
import { test } from 'node:test';
import { totalPayments } from './solution.ts';

test('adds up charges and refunds separately', () => {
  const totals = totalPayments([
    { type: 'charge', id: 'ch_1', amountCents: 4000 },
    { type: 'charge', id: 'ch_2', amountCents: 2500 },
    { type: 'refund', chargeId: 'ch_1', amountCents: 4000 },
  ]);
  assert.deepEqual(totals, { received: 6500, refunded: 4000, failed: 0 });
});
