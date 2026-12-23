import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fulfillmentAction } from '../src/fulfillment.ts';

test('a refunded order is cancelled, not shipped', () => {
  assert.equal(fulfillmentAction('refunded'), 'cancel');
});
