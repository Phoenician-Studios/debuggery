import assert from 'node:assert/strict';
import { test } from 'node:test';
import { salesTable } from './solution.ts';

test('adds up several sales in the same month', () => {
  const sale = { product: 'Lamp', month: '2027-01', cents: 4000 };
  assert.deepEqual(salesTable([sale, sale, sale]).rows, [{ product: 'Lamp', amounts: [12000] }]);
});

test('months are in order, whatever order the sales are in', () => {
  const table = salesTable([
    { product: 'Lamp', month: '2027-02', cents: 2 },
    { product: 'Lamp', month: '2026-11', cents: 11 },
    { product: 'Lamp', month: '2027-01', cents: 1 },
  ]);
  assert.deepEqual(table.months, ['2026-11', '2027-01', '2027-02']);
  assert.deepEqual(table.rows, [{ product: 'Lamp', amounts: [11, 1, 2] }]);
});

test('products keep the order they first appear in', () => {
  const products = ['Rug', 'Lamp', 'Rug', 'Chair'];
  const table = salesTable(products.map((product) => ({ product, month: '2027-01', cents: 1 })));
  assert.deepEqual(
    table.rows.map(({ product }) => product),
    ['Rug', 'Lamp', 'Chair'],
  );
});

test('no sales give an empty table', () => {
  assert.deepEqual(salesTable([]), { months: [], rows: [] });
});

test('a product can have any name', () => {
  const table = salesTable([{ product: 'constructor', month: '2027-01', cents: 5 }]);
  assert.deepEqual(table.rows, [{ product: 'constructor', amounts: [5] }]);
});
