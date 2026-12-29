import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestShop } from '../support/testShop.ts';

const fern = { customer: 'Ines', item: 'Boston fern', totalCents: 2400 };

test('a paid order is marked paid and gets one receipt', async () => {
  const { checkout, orders, clock, db } = openTestShop();
  void checkout.pay(fern);
  await clock.finish();
  assert.equal(orders.get('F-2040').status, 'paid');
  assert.equal(db.prepare('SELECT * FROM receipts').all().length, 1);
});

test('a declined card is not tried again', async () => {
  const { checkout, orders, clock, provider } = openTestShop();
  provider.plan('Ines', { declines: true });
  void checkout.pay(fern);
  await clock.finish();
  assert.equal(orders.get('F-2040').status, 'declined');
  assert.equal(provider.charges.length, 0);
});

test('a payment is tried again when the request gets lost', async () => {
  const { checkout, orders, clock, provider } = openTestShop();
  provider.plan('Ines', { loses: 'request' });
  void checkout.pay(fern);
  await clock.finish();
  assert.equal(orders.get('F-2040').status, 'paid');
  assert.equal(provider.charges.length, 1);
});

test('an order waits for someone to look when no try gets a response', async () => {
  const { checkout, orders, clock, provider } = openTestShop();
  provider.plan('Ines', { loses: 'request' }, { loses: 'request' }, { loses: 'request' });
  void checkout.pay(fern);
  await clock.finish();
  assert.equal(orders.get('F-2040').status, 'checking payment');
});
