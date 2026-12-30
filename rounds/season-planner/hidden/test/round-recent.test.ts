import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Catalog } from '../src/catalog.ts';
import type { NewStyle } from '../src/types.ts';

function style(name: string): NewStyle {
  return { name, season: 'AW27', status: 'draft', bom: [], colorways: [] };
}

function catalogWith(...names: string[]): Catalog {
  const catalog = new Catalog();
  for (const name of names) catalog.add(style(name));
  return catalog;
}

test('opening the catalog page does not change Recently added', () => {
  const catalog = catalogWith('Wool Scarf', 'Beanie', 'Mitts');
  catalog.list();
  assert.deepEqual(
    catalog.recentlyAdded(2).map((each) => each.name),
    ['Mitts', 'Beanie'],
  );
});

test('styles added after the catalog page was opened show up first', () => {
  const catalog = catalogWith('Zip Hoodie', 'Apron');
  catalog.list();
  catalog.add(style('Mac'));
  assert.deepEqual(
    catalog.recentlyAdded(3).map((each) => each.name),
    ['Mac', 'Apron', 'Zip Hoodie'],
  );
});

test('the catalog page is still A to Z, every time', () => {
  const catalog = catalogWith('Parka', 'Gilet', 'Tote');
  catalog.list();
  catalog.add(style('Bucket Hat'));
  assert.deepEqual(
    catalog.list().map((each) => each.name),
    ['Bucket Hat', 'Gilet', 'Parka', 'Tote'],
  );
});

test('changing the list the catalog page got does not change the catalog', () => {
  const catalog = catalogWith('Parka', 'Gilet');
  catalog.list().pop();
  assert.equal(catalog.list().length, 2);
});

test('season filtering keeps the order styles were added in', () => {
  const catalog = catalogWith('Smock', 'Cagoule');
  catalog.list();
  assert.deepEqual(
    catalog.bySeason('AW27').map((each) => each.name),
    ['Smock', 'Cagoule'],
  );
});
