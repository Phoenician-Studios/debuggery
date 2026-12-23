import assert from 'node:assert/strict';
import { test } from 'node:test';
import { marginOf, wholesalePriceCents } from '../src/costing.ts';

test('a 60% margin on a 2000 cent cost gives a 5000 cent price', () => {
  assert.equal(wholesalePriceCents(2000, 0.6), 5000);
});

test('a 50% margin doubles the cost', () => {
  assert.equal(wholesalePriceCents(1250, 0.5), 2500);
});

test('a 0% margin sells at cost', () => {
  assert.equal(wholesalePriceCents(800, 0), 800);
});

test('the suggested price really has the target margin', () => {
  for (const [cost, target] of [
    [400, 0.55],
    [1999, 0.62],
    [3150, 0.7],
  ] as const) {
    const price = wholesalePriceCents(cost, target);
    assert.ok(Math.abs(marginOf(price, cost) - target) < 0.001, `${cost} at ${target}: ${price}`);
  }
});

test('prices are whole cents', () => {
  assert.ok(Number.isInteger(wholesalePriceCents(333, 0.6)));
});
