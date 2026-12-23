import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isValidCoupon, validCoupons } from '../src/coupons.js';

test('the same good code checked again is still good', () => {
  assert.equal(isValidCoupon('FREESHIP25'), true);
  assert.equal(isValidCoupon('FREESHIP25'), true);
  assert.equal(isValidCoupon('FREESHIP25'), true);
});

test('a bad code in the middle does not change the answer for the rest', () => {
  assert.deepEqual(validCoupons(['AUTUMN-15', 'nope', 'WINTER-30', 'VIP2027']), [
    'AUTUMN-15',
    'WINTER-30',
    'VIP2027',
  ]);
});

test('spaces around a code are fine', () => {
  assert.deepEqual(validCoupons(['  SPRING-2027 ', 'WELCOME10\n']), [
    '  SPRING-2027 ',
    'WELCOME10\n',
  ]);
});

test('a good code with something stuck on either end is still rejected', () => {
  assert.equal(isValidCoupon('XSPRING-2027!'), false);
  assert.equal(isValidCoupon('SPRING-2027 OR 1=1'), false);
  assert.equal(isValidCoupon('welcome10'), false);
  assert.equal(isValidCoupon('WELCOME123456'), false);
});
