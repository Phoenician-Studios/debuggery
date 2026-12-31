import assert from 'node:assert/strict';
import { test } from 'node:test';
import { platform } from '../src/platform.ts';
import { openTestShop } from '../support/testShop.ts';

const at = Date.parse('2026-12-14T09:00:00Z');

const orderCount = 440;

/** An order comes in every eighth of a second, so every server is always working on one. */
async function releaseWhileOrdersComeIn() {
  const shop = openTestShop();
  shop.release('84');
  shop.clock.at(at, () => shop.release('85'));
  for (let count = 0; count < orderCount; count += 1) {
    const order = { id: `W-${count}`, wreath: 'Fir', deliverOn: '2026-12-18' };
    shop.placeOrderAt(at - 5_000 + count * 125, order);
  }
  await shop.clock.finish();
  return shop;
}

test('during a release, every order gets a response', async () => {
  const { balancerRecord } = await releaseWhileOrdersComeIn();
  assert.equal(balancerRecord.length, orderCount);
  assert.deepEqual(
    balancerRecord.filter(({ status }) => status !== 201).map(({ order }) => order),
    [],
  );
});

test('an order that a server is working on when it is told to stop still gets saved', async () => {
  const { balancerRecord, savedOrders } = await releaseWhileOrdersComeIn();
  const interrupted = balancerRecord.filter(({ text }) => text.includes('closed'));
  assert.deepEqual(
    interrupted.map(({ order }) => order),
    [],
  );
  assert.equal(savedOrders().length, balancerRecord.filter(({ status }) => status === 201).length);
});

test('every old server stops by itself, before the platform has to kill it', async () => {
  const shop = await releaseWhileOrdersComeIn();
  const old = shop.platform.runs.slice(0, platform.servers);
  assert.deepEqual(
    old.map(({ exitCode }) => exitCode),
    [0, 0, 0],
  );
});
