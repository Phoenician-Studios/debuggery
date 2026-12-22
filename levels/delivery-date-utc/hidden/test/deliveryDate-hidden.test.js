import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { formatDeliveryDate } from '../src/deliveryDate.js';

const originalZone = process.env.TZ;
afterEach(() => {
  process.env.TZ = originalZone;
});

test('customers west of London see the right day', () => {
  process.env.TZ = 'Pacific/Honolulu';
  assert.equal(formatDeliveryDate('2027-01-04'), 'Monday, January 4');
  process.env.TZ = 'America/Los_Angeles';
  assert.equal(formatDeliveryDate('2027-07-31'), 'Saturday, July 31');
});

test('customers east of London see the right day', () => {
  process.env.TZ = 'Asia/Tokyo';
  assert.equal(formatDeliveryDate('2027-11-20'), 'Saturday, November 20');
});

test('the last day of the year stays in that year', () => {
  process.env.TZ = 'America/New_York';
  assert.equal(formatDeliveryDate('2027-12-31'), 'Friday, December 31');
});
