import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Catalog } from '../src/catalog.ts';
import type { NewStyle } from '../src/types.ts';

function fleece(): NewStyle {
  return {
    name: 'Ridge Fleece',
    season: 'AW27',
    status: 'approved',
    bom: [{ materialId: 'MAT-POLAR-300', quantity: 1.5, unitCostCents: 1000 }],
    colourways: [
      { code: 'MOSS', name: 'Moss', status: 'active', sizeRun: { S: 40, M: 80 } },
      { code: 'RUST', name: 'Rust', status: 'dropped', sizeRun: { S: 10 } },
      { code: 'INK', name: 'Ink', status: 'active', sizeRun: { M: 25 } },
    ],
  };
}

function setUp() {
  const catalog = new Catalog();
  catalog.add({ ...fleece(), name: 'Something else' });
  const original = catalog.add(fleece());
  const snapshot = structuredClone(original);
  const copy = catalog.carryOver(original.id, 'AW28');
  return { catalog, original, snapshot, copy };
}

test('the carried-over style is a new draft in the new season', () => {
  const { original, copy } = setUp();
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.name, 'Ridge Fleece');
  assert.equal(copy.season, 'AW28');
  assert.equal(copy.status, 'draft');
  assert.equal(copy.carriedOverFrom, original.id);
  assert.deepEqual(copy.bom, original.bom);
});

test('it is added to the catalogue', () => {
  const { catalog, copy } = setUp();
  assert.equal(catalog.get(copy.id), copy);
  assert.deepEqual(
    catalog.bySeason('AW28').map((style) => style.id),
    [copy.id],
  );
  assert.equal(catalog.recentlyAdded(1)[0]?.id, copy.id);
});

test('dropped colourways stay behind', () => {
  const { copy } = setUp();
  assert.deepEqual(
    copy.colourways.map((colourway) => colourway.code),
    ['MOSS', 'INK'],
  );
});

test('editing the new style never changes the original', () => {
  const { original, snapshot, copy } = setUp();
  copy.name = 'Ridge Fleece II';
  copy.colourways[0].sizeRun.S = 999;
  copy.colourways[0].name = 'Forest';
  copy.colourways.push({ code: 'SNOW', name: 'Snow', status: 'active', sizeRun: {} });
  copy.bom[0].unitCostCents = 1;
  copy.bom.push({ materialId: 'MAT-HOOD', quantity: 1, unitCostCents: 300 });
  assert.deepEqual(original, snapshot);
});

test('the original is left exactly as it was', () => {
  const { original, snapshot } = setUp();
  assert.deepEqual(original, snapshot);
});

test('ids stay unique when carrying over twice', () => {
  const { catalog, original, copy } = setUp();
  const again = catalog.carryOver(original.id, 'SS29');
  assert.equal(new Set([original.id, copy.id, again.id]).size, 3);
});

test('carrying over into the same season throws', () => {
  const { catalog, original } = setUp();
  assert.throws(() => catalog.carryOver(original.id, 'AW27'));
});

test('an unknown style id throws', () => {
  const { catalog } = setUp();
  assert.throws(() => catalog.carryOver('STY-9999', 'AW28'));
});
