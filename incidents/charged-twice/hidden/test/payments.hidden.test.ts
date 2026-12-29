import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runEvening } from '../scenario/evening.ts';
import type { Behavior } from '../support/fakeProvider.ts';
import { openTestShop } from '../support/testShop.ts';

const orchid = { customer: 'Ravi', item: 'Orchid', totalCents: 3300 };

async function buyOrchid(...behaviors: Behavior[]) {
  const shop = openTestShop();
  shop.provider.plan(orchid.customer, ...behaviors);
  void shop.checkout.pay(orchid);
  await shop.clock.finish();
  return shop;
}

test("a slow response doesn't lead to a second charge", async () => {
  const { provider } = await buyOrchid({ respondsAfterMs: 2_700 }, { respondsAfterMs: 600 });
  assert.equal(provider.charges.length, 1);
});

test("when the response gets lost, the customer isn't charged again", async () => {
  const { provider, orders } = await buyOrchid({ loses: 'response' });
  assert.equal(provider.charges.length, 1);
  assert.equal(orders.get('F-2040').status, 'paid');
});

test('when the request itself gets lost, the payment is still tried again', async () => {
  const { provider, orders } = await buyOrchid({ loses: 'request' });
  assert.equal(provider.charges.length, 1);
  assert.equal(orders.get('F-2040').status, 'paid');
});

test('somebody who buys the same thing twice pays for both', async () => {
  const { checkout, clock, provider } = openTestShop();
  void checkout.pay(orchid);
  await clock.finish();
  void checkout.pay(orchid);
  await clock.finish();
  assert.equal(provider.charges.length, 2);
});

test('in a replay of the evening, every paid order is charged once', async () => {
  const { charges, db } = await runEvening();
  const paid = db.prepare(`SELECT id FROM orders WHERE status = 'paid' ORDER BY id`).all();
  assert.deepEqual(
    charges.map((charge) => charge.orderId).sort(),
    paid.map((row) => row.id),
  );
});
