import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fewestVouchers } from './solution.ts';

test('uses the same voucher more than once', () => {
  assert.equal(fewestVouchers([5, 10, 20], 45), 3);
  assert.equal(fewestVouchers([5], 20), 4);
});

test("returns undefined when it can't be paid exactly", () => {
  assert.equal(fewestVouchers([5, 10], 12), undefined);
});
