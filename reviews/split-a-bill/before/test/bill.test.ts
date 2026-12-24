import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newBill } from '../src/bill.ts';

test('refuses a bill that makes no sense', () => {
  assert.throws(() => newBill(0, 'Ana', ['Ana']), /more than nothing/);
  assert.throws(() => newBill(12.5, 'Ana', ['Ana']), /whole number/);
  assert.throws(() => newBill(1250, 'Ana', ['Ana', 'Ben', 'Ben']), /twice/);
  assert.throws(() => newBill(1250, 'Ana', ['Ben']), /has to be on the bill/);
  assert.throws(() => newBill(1250, 'Ana', []), /has to be on the bill/);
});
