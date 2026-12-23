import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Catalog } from '../src/catalog.ts';
import { buySummary, totalUnits } from '../src/sizeRuns.ts';
import { anorak, harbourCap, ridgeFleece } from '../fixtures/sampleStyles.ts';

test('a size run totals its units', () => {
  assert.equal(totalUnits({ S: 40, M: 80, L: 60 }), 180);
});

test('the buy summary covers active colourways of approved styles only', () => {
  const catalog = new Catalog();
  catalog.add(ridgeFleece());
  catalog.add(harbourCap());
  catalog.add(anorak());

  const summary = buySummary(catalog.bySeason('AW27').concat(catalog.bySeason('SS28')));

  assert.deepEqual(
    summary.lines.map((line) => [line.colourway, line.units]),
    [
      ['MOSS', 180],
      ['NAVY', 120],
    ],
  );
  assert.equal(summary.totalUnits, 300);
  assert.equal(summary.totalCostCents, 180 * 2000 + 120 * 400);
});
