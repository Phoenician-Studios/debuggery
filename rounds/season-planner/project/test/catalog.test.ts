import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Catalog } from '../src/catalog.ts';
import { anorak, harborCap, ridgeFleece } from '../fixtures/sampleStyles.ts';

test('new styles get numbered ids', () => {
  const catalog = new Catalog();
  assert.equal(catalog.add(ridgeFleece()).id, 'STY-0001');
  assert.equal(catalog.add(harborCap()).id, 'STY-0002');
});

test('the catalog page lists styles from A to Z', () => {
  const catalog = new Catalog();
  catalog.add(ridgeFleece());
  catalog.add(harborCap());
  catalog.add(anorak());
  assert.deepEqual(
    catalog.list().map((style) => style.name),
    ['Anorak', 'Harbor Cap', 'Ridge Fleece'],
  );
});

test('the dashboard shows the newest styles first', () => {
  const catalog = new Catalog();
  catalog.add(ridgeFleece());
  catalog.add(harborCap());
  catalog.add(anorak());
  assert.deepEqual(
    catalog.recentlyAdded(2).map((style) => style.name),
    ['Anorak', 'Harbor Cap'],
  );
});

test('styles can be filtered by season', () => {
  const catalog = new Catalog();
  catalog.add(ridgeFleece());
  catalog.add(anorak());
  assert.deepEqual(
    catalog.bySeason('SS28').map((style) => style.name),
    ['Anorak'],
  );
});
