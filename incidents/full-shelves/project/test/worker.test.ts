import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestTeaShop } from '../support/testTeaShop.ts';

test('an order lowers the stock and gets its labels', async () => {
  const shop = openTestTeaShop();
  shop.stock.count('Sencha', 30);
  shop.startWorker();
  shop.placeOrder({ id: 'T-1', tea: 'Sencha', boxes: 4 });
  await shop.clock.finish();
  assert.equal(shop.stock.boxesOf('Sencha'), 26);
  assert.deepEqual(shop.labelSheets(), ['T-1']);
});

test('an order that comes in while the worker is down is prepared later', async () => {
  const shop = openTestTeaShop();
  shop.stock.count('Sencha', 30);
  shop.placeOrder({ id: 'T-1', tea: 'Sencha', boxes: 4 });
  shop.clock.at('2026-12-08T09:00:00Z', () => shop.startWorker());
  await shop.clock.finish();
  assert.equal(shop.stock.boxesOf('Sencha'), 26);
});

test('a confirmed message is not given out again', async () => {
  const shop = openTestTeaShop();
  shop.stock.count('Sencha', 30);
  shop.startWorker();
  shop.placeOrder({ id: 'T-1', tea: 'Sencha', boxes: 4 });
  await shop.clock.finish();
  assert.equal(shop.queue.deliveries.length, 1);
});
