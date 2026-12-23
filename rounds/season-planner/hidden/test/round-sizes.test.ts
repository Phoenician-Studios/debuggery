import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buySummary, totalUnits } from '../src/sizeRuns.ts';
import type { Style } from '../src/types.ts';

function fleeceWithCharcoal(): Style {
  return {
    id: 'STY-0001',
    name: 'Ridge Fleece',
    season: 'AW27',
    status: 'approved',
    bom: [{ materialId: 'MAT-POLAR-300', quantity: 2, unitCostCents: 1000 }],
    colourways: [
      { code: 'MOSS', name: 'Moss', status: 'active', sizeRun: { S: 4, M: 6 } },
      { code: 'CHAR', name: 'Charcoal', status: 'active', sizeRun: {} },
    ],
  };
}

test('a size run with no sizes has 0 units', () => {
  assert.equal(totalUnits({}), 0);
});

test('a single size still totals correctly', () => {
  assert.equal(totalUnits({ ONE: 7 }), 7);
});

test('the buy summary loads with a colourway that has no sizes yet', () => {
  const summary = buySummary([fleeceWithCharcoal()]);
  assert.deepEqual(
    summary.lines.map((line) => [line.colourway, line.units]),
    [
      ['MOSS', 10],
      ['CHAR', 0],
    ],
  );
  assert.equal(summary.totalCostCents, 10 * 2000);
});
