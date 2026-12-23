import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fewestVouchers } from './solution.ts';

test('the biggest voucher is not always part of the answer', () => {
  assert.equal(fewestVouchers([1, 30, 40], 60), 2);
  assert.equal(fewestVouchers([40, 30, 1], 60), 2);
});

test('finds a way when the biggest one leads nowhere', () => {
  assert.equal(fewestVouchers([2, 5], 6), 3);
});

test('paying nothing takes nothing', () => {
  assert.equal(fewestVouchers([5, 10], 0), 0);
  assert.equal(fewestVouchers([], 0), 0);
});

test('no vouchers at all', () => {
  assert.equal(fewestVouchers([], 10), undefined);
});

test('is quick for large amounts', () => {
  assert.equal(fewestVouchers([1, 7, 60, 250], 9999), 46);
});
