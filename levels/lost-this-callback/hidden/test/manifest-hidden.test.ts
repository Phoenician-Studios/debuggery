import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TruckManifest } from '../src/manifest.ts';

test('single parcels and pallets add up together', () => {
  const manifest = new TruckManifest();
  manifest.addParcel({ trackingNumber: 'DX-2001', weightGrams: 500 });
  manifest.addPallet([
    { trackingNumber: 'DX-2002', weightGrams: 250 },
    { trackingNumber: 'DX-2003', weightGrams: 250 },
    { trackingNumber: 'DX-2004', weightGrams: 1000 },
  ]);
  assert.equal(manifest.parcelCount, 4);
  assert.equal(manifest.totalWeightGrams, 2000);
});

test('an empty pallet changes nothing', () => {
  const manifest = new TruckManifest();
  manifest.addPallet([]);
  assert.equal(manifest.parcelCount, 0);
});

test('two trucks loading at once keep separate totals', () => {
  const first = new TruckManifest();
  const second = new TruckManifest();
  first.addPallet([{ trackingNumber: 'DX-3001', weightGrams: 900 }]);
  second.addPallet([{ trackingNumber: 'DX-3002', weightGrams: 100 }]);
  assert.equal(first.totalWeightGrams, 900);
  assert.equal(second.totalWeightGrams, 100);
});
