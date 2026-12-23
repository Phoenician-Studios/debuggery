import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TruckManifest } from '../src/manifest.ts';

test('scanning a pallet adds every parcel on it to the totals', () => {
  const manifest = new TruckManifest();

  manifest.addPallet([
    { trackingNumber: 'DX-1001', weightGrams: 1200 },
    { trackingNumber: 'DX-1002', weightGrams: 800 },
  ]);

  assert.equal(manifest.parcelCount, 2);
  assert.equal(manifest.totalWeightGrams, 2000);
});
