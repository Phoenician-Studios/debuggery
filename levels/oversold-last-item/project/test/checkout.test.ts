import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Checkout } from '../src/checkout.ts';

test('two shoppers racing for the last print: one gets it, one is told it sold out', async () => {
  const charged: string[] = [];
  const checkout = new Checkout(new Map([['print-harbour-a3', 1]]), async (customerId) => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    charged.push(customerId);
  });

  const results = await Promise.allSettled([
    checkout.buy('cus-ida', 'print-harbour-a3', 4500),
    checkout.buy('cus-tom', 'print-harbour-a3', 4500),
  ]);

  assert.deepEqual(
    results.map((result) => result.status),
    ['fulfilled', 'rejected'],
  );
  assert.deepEqual(charged, ['cus-ida']);
  assert.equal(checkout.remaining('print-harbour-a3'), 0);
});
