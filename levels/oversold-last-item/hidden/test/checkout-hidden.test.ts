import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Checkout, OutOfStockError, type ChargeCard } from '../src/checkout.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

test('a declined card puts the item back for the next shopper', async () => {
  const charged: string[] = [];
  const chargeCard: ChargeCard = async (customerId) => {
    await wait(2);
    if (customerId === 'cus-declined') throw new Error('card declined');
    charged.push(customerId);
  };
  const checkout = new Checkout(new Map([['mug-fern', 1]]), chargeCard);

  await assert.rejects(checkout.buy('cus-declined', 'mug-fern', 1800), /card declined/);
  assert.equal(checkout.remaining('mug-fern'), 1);

  await checkout.buy('cus-ada', 'mug-fern', 1800);
  assert.deepEqual(charged, ['cus-ada']);
  assert.equal(checkout.remaining('mug-fern'), 0);
});

test('a shopper who arrives while a payment is pending is not charged for an item that is spoken for', async () => {
  const charged: string[] = [];
  const checkout = new Checkout(new Map([['tote-moth', 1]]), async (customerId) => {
    await wait(customerId === 'cus-slow' ? 10 : 1);
    charged.push(customerId);
  });

  const first = checkout.buy('cus-slow', 'tote-moth', 2200);
  await wait(2);
  await assert.rejects(checkout.buy('cus-quick', 'tote-moth', 2200), OutOfStockError);
  await first;

  assert.deepEqual(charged, ['cus-slow']);
  assert.equal(checkout.remaining('tote-moth'), 0);
});

test('five shoppers for three items: three are charged, two are turned away', async () => {
  const charged: string[] = [];
  const checkout = new Checkout(new Map([['zine-07', 3]]), async (customerId) => {
    await wait(3);
    charged.push(customerId);
  });

  const shoppers = ['cus-1', 'cus-2', 'cus-3', 'cus-4', 'cus-5'];
  const results = await Promise.allSettled(shoppers.map((id) => checkout.buy(id, 'zine-07', 900)));

  assert.equal(results.filter((result) => result.status === 'fulfilled').length, 3);
  assert.equal(charged.length, 3);
  assert.equal(checkout.remaining('zine-07'), 0);
});

test('an unknown item is out of stock and nobody is charged', async () => {
  let charges = 0;
  const checkout = new Checkout(new Map(), async () => {
    charges += 1;
  });

  await assert.rejects(checkout.buy('cus-ada', 'poster-none', 1000), OutOfStockError);
  assert.equal(charges, 0);
});
