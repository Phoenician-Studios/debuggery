import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openTestShop } from '../support/testShop.ts';

test('a notice that arrives twice is handled once', async () => {
  const { checkout, webhooks, clock, provider, lines } = openTestShop();
  provider.onCharge = (notice) => {
    webhooks.receive(notice);
    webhooks.receive(notice);
  };
  void checkout.pay({ customer: 'Tomas', item: 'Snake plant', totalCents: 3100 });
  await clock.finish();
  const messages = lines.map((line) => line.message);
  assert.equal(messages.filter((message) => message === 'order paid by notice').length, 1);
  assert.equal(messages.filter((message) => message === 'notice already handled').length, 1);
});
