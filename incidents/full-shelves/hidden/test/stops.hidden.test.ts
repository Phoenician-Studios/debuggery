import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestTeaShop } from '../support/testTeaShop.ts';

const start = Date.parse('2026-12-08T08:00:00Z');
const labelsTakeMs = 2_000;

/** Two orders arrive together. The worker is stopped after a while, and a new one starts. */
async function stopAfter(ms: number) {
  const shop = openTestTeaShop();
  shop.stock.count('Sencha', 30);
  shop.stock.count('Rooibos', 20);
  shop.startWorker();
  shop.placeOrder({ id: 'T-1', tea: 'Sencha', boxes: 4 });
  shop.placeOrder({ id: 'T-2', tea: 'Rooibos', boxes: 3 });
  shop.clock.at(start + ms, () => shop.stopWorker());
  shop.clock.at(start + ms + 5_000, () => shop.startWorker());
  await shop.clock.finish();
  return shop;
}

test('when the worker stops halfway through an order, the stock goes down once', async () => {
  const { stock } = await stopAfter(labelsTakeMs / 2);
  assert.equal(stock.boxesOf('Sencha'), 26);
});

test('when the worker stops halfway through an order, the labels still get made', async () => {
  const { labelSheets } = await stopAfter(labelsTakeMs / 2);
  assert.deepEqual(labelSheets(), ['T-1', 'T-2']);
});

test('an order that was still waiting when the worker stopped is counted', async () => {
  const { stock } = await stopAfter(labelsTakeMs / 2);
  assert.equal(stock.boxesOf('Rooibos'), 17);
});

test('a stop just before the message is confirmed does not count the order twice', async () => {
  const { stock } = await stopAfter(labelsTakeMs + 20);
  assert.equal(stock.boxesOf('Sencha'), 26);
});

test('two orders for the same tea and the same number of boxes both count', async () => {
  const shop = openTestTeaShop();
  shop.stock.count('Sencha', 30);
  shop.startWorker();
  shop.placeOrder({ id: 'T-1', tea: 'Sencha', boxes: 4 });
  shop.placeOrder({ id: 'T-2', tea: 'Sencha', boxes: 4 });
  await shop.clock.finish();
  assert.equal(shop.stock.boxesOf('Sencha'), 22);
});
