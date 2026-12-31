import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestShop } from '../support/testShop.ts';

test('an order is paid and saved, and the customer gets a receipt', async () => {
  const shop = openTestShop();
  shop.release('84');
  shop.placeOrderAt('2026-12-14T08:01:00Z', { id: 'W-1', wreath: 'Fir', deliverOn: '2026-12-18' });
  await shop.clock.finish();
  assert.deepEqual(shop.savedOrders(), ['W-1']);
  const [order] = shop.balancerRecord;
  assert.equal(order?.status, 201);
  assert.equal(order?.text, 'Fir wreath, order W-1. We deliver it on Friday.');
});

test('a release replaces the servers one at a time', async () => {
  const shop = openTestShop();
  shop.release('84');
  shop.clock.at('2026-12-14T09:00:00Z', () => shop.release('85'));
  await shop.clock.finish();
  assert.deepEqual(
    shop.platform.runs.map(({ name, exitCode }) => [name, exitCode]),
    [
      ['shop-84a', 0],
      ['shop-84b', 0],
      ['shop-84c', 0],
      ['shop-85a', null],
      ['shop-85b', null],
      ['shop-85c', null],
    ],
  );
});

test('a server finishes the order it is working on before it stops', async () => {
  const shop = openTestShop();
  shop.release('84');
  shop.placeOrderAt('2026-12-14T08:01:00Z', { id: 'W-1', wreath: 'Fir', deliverOn: '2026-12-18' });
  shop.clock.at(Date.parse('2026-12-14T08:01:00Z') + 200, () => shop.platform.stopAll());
  await shop.clock.finish();
  assert.deepEqual(shop.savedOrders(), ['W-1']);
  assert.equal(shop.balancerRecord[0]?.status, 201);
});
