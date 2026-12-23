import assert from 'node:assert/strict';
import { test } from 'node:test';
import { marginOf, unitCostCents } from '../src/costing.ts';
import { harbourCap, ridgeFleece } from '../fixtures/sampleStyles.ts';

test('unit cost adds up every line of the bill of materials', () => {
  assert.equal(unitCostCents(ridgeFleece().bom), 2000);
  assert.equal(unitCostCents(harbourCap().bom), 400);
});

test('an empty bill of materials costs nothing', () => {
  assert.equal(unitCostCents([]), 0);
});

test('margin is the share of the price that is profit', () => {
  assert.equal(marginOf(1000, 400), 0.6);
});
