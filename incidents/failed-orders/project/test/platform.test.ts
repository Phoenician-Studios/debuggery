import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestShop } from '../support/testShop.ts';

async function releaseOnce() {
  const shop = openTestShop();
  shop.release('84');
  shop.clock.at('2026-12-14T09:00:00Z', () => shop.release('85'));
  for (let second = 0; second < 60; second += 1) {
    const order = { id: `W-${second}`, wreath: 'Fir', deliverOn: '2026-12-18' };
    shop.placeOrderAt(Date.parse('2026-12-14T09:00:00Z') + second * 1_000, order);
  }
  await shop.clock.finish();
  const { lines, balancerRecord, platform } = shop;
  return {
    lines,
    balancerRecord,
    servers: platform.runs.map(({ name, stoppedAt }) => [name, stoppedAt]),
  };
}

test('the same release leaves the same record twice', async () => {
  const [once, again] = [await releaseOnce(), await releaseOnce()];
  assert.equal(once.balancerRecord.length, 60);
  assert.deepEqual(once, again);
});
