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

test('a slow answer still means one charge', async () => {
  const { provider } = await buyOrchid({ answersAfterMs: 2_700 }, { answersAfterMs: 600 });
  assert.equal(provider.charges.length, 1);
});

test('a charge whose answer gets lost is not made again', async () => {
  const { provider, orders } = await buyOrchid({ loses: 'answer' });
  assert.equal(provider.charges.length, 1);
  assert.equal(orders.get('F-2040').status, 'paid');
});

test('a request that never arrived is still tried again', async () => {
  const { provider, orders } = await buyOrchid({ loses: 'request' });
  assert.equal(provider.charges.length, 1);
  assert.equal(orders.get('F-2040').status, 'paid');
});

test('buying the same thing twice on purpose is two charges', async () => {
  const { checkout, clock, provider } = openTestShop();
  void checkout.pay(orchid);
  await clock.finish();
  void checkout.pay(orchid);
  await clock.finish();
  assert.equal(provider.charges.length, 2);
});

test('replaying the evening charges every paid order once', async () => {
  const { charges, db } = await runEvening();
  const paid = db.prepare(`SELECT id FROM orders WHERE status = 'paid' ORDER BY id`).all();
  assert.deepEqual(
    charges.map((charge) => charge.orderId).sort(),
    paid.map((row) => row.id),
  );
});
