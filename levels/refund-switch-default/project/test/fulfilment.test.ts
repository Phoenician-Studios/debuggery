import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fulfilmentAction } from '../src/fulfilment.ts';

test('a refunded order is cancelled, not shipped', () => {
  assert.equal(fulfilmentAction('refunded'), 'cancel');
});
