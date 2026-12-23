import assert from 'node:assert/strict';
import { test } from 'node:test';
import { salesTable } from './solution.ts';

test('puts each amount in the column of its month', () => {
  const table = salesTable([
    { product: 'Lamp', month: '2027-01', cents: 4000 },
    { product: 'Lamp', month: '2027-02', cents: 5000 },
    { product: 'Rug', month: '2027-02', cents: 9000 },
  ]);
  assert.deepEqual(table, {
    months: ['2027-01', '2027-02'],
    rows: [
      { product: 'Lamp', amounts: [4000, 5000] },
      { product: 'Rug', amounts: [0, 9000] },
    ],
  });
});
