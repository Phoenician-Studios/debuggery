import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fulfillmentAction, type PaymentStatus } from '../src/fulfillment.ts';

test('every known status gets the right action', () => {
  assert.equal(fulfillmentAction('pending'), 'hold');
  assert.equal(fulfillmentAction('paid'), 'ship');
  assert.equal(fulfillmentAction('failed'), 'cancel');
  assert.equal(fulfillmentAction('refunded'), 'cancel');
});

test('a status the code has never seen stops the job instead of guessing', () => {
  // The webhook is JSON, so nothing stops the provider sending a brand new status.
  const fromWebhook = JSON.parse('"disputed"') as PaymentStatus;
  assert.throws(() => fulfillmentAction(fromWebhook), /disputed/);
});
