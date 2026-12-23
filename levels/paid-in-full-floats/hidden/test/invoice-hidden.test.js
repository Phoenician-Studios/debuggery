import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPaidInFull } from '../src/invoice.js';

test('small split payments that add up exactly are paid in full', () => {
  assert.equal(isPaidInFull([0.1, 0.2], 0.3), true);
});

test('a large invoice paid in pieces is paid in full', () => {
  assert.equal(isPaidInFull([1234.56, 0.1, 0.2], 1234.86), true);
  assert.equal(isPaidInFull([333.33, 333.33, 333.34], 1000), true);
});

test('a payment one cent short is still unpaid', () => {
  assert.equal(isPaidInFull([19.98], 19.99), false);
  assert.equal(isPaidInFull([10, 9.99], 20), false);
});

test('overpaying counts as paid', () => {
  assert.equal(isPaidInFull([25], 19.99), true);
});

test('no payments means unpaid', () => {
  assert.equal(isPaidInFull([], 5), false);
});
