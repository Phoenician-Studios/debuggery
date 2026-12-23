import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fulfilmentAction, type PaymentStatus } from '../src/fulfilment.ts';

test('every known status gets the right action', () => {
  assert.equal(fulfilmentAction('pending'), 'hold');
  assert.equal(fulfilmentAction('paid'), 'ship');
  assert.equal(fulfilmentAction('failed'), 'cancel');
  assert.equal(fulfilmentAction('refunded'), 'cancel');
});

test('a status the code has never seen stops the job instead of guessing', () => {
  // The webhook is JSON, so nothing stops the provider sending a brand new status.
  const fromWebhook = JSON.parse('"disputed"') as PaymentStatus;
  assert.throws(() => fulfilmentAction(fromWebhook), /disputed/);
});
