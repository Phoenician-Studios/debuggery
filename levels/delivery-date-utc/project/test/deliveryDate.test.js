import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDeliveryDate } from '../src/deliveryDate.js';

test('a customer in Chicago sees the delivery date the warehouse gave', () => {
  process.env.TZ = 'America/Chicago';

  assert.equal(formatDeliveryDate('2027-03-14'), 'Sunday, March 14');
});
