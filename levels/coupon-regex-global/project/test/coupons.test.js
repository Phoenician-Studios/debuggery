import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validCoupons } from '../src/coupons.js';

test('a basket with two good coupons keeps both', () => {
  assert.deepEqual(validCoupons(['SPRING-2027', 'WELCOME10']), ['SPRING-2027', 'WELCOME10']);
});
