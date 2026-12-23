/** Sample styles the tests share. node --test runs every file in test/, so they live here. */
import type { NewStyle } from '../src/types.ts';

/** A fleece with two colourways, one of them dropped. Costs 2000 cents a unit. */
export function ridgeFleece(): NewStyle {
  return {
    name: 'Ridge Fleece',
    season: 'AW27',
    status: 'approved',
    bom: [
      { materialId: 'MAT-POLAR-300', quantity: 1.5, unitCostCents: 1000 },
      { materialId: 'MAT-ZIP-COIL-5', quantity: 1, unitCostCents: 200 },
      { materialId: 'MAT-LABEL-WOVEN', quantity: 2, unitCostCents: 75 },
      { materialId: 'MAT-THREAD-POLY', quantity: 0.5, unitCostCents: 300 },
    ],
    colourways: [
      { code: 'MOSS', name: 'Moss', status: 'active', sizeRun: { S: 40, M: 80, L: 60 } },
      { code: 'RUST', name: 'Rust', status: 'dropped', sizeRun: { S: 10, M: 20, L: 10 } },
    ],
  };
}

/** A cap with one colourway. Costs 400 cents a unit. */
export function harbourCap(): NewStyle {
  return {
    name: 'Harbour Cap',
    season: 'AW27',
    status: 'approved',
    bom: [
      { materialId: 'MAT-TWILL-COTTON', quantity: 0.5, unitCostCents: 600 },
      { materialId: 'MAT-BUCKLE-BRASS', quantity: 1, unitCostCents: 100 },
    ],
    colourways: [{ code: 'NAVY', name: 'Navy', status: 'active', sizeRun: { ONE: 120 } }],
  };
}

export function anorak(): NewStyle {
  return {
    name: 'Anorak',
    season: 'SS28',
    status: 'draft',
    bom: [{ materialId: 'MAT-NYLON-RIP', quantity: 2, unitCostCents: 900 }],
    colourways: [{ code: 'SAND', name: 'Sand', status: 'active', sizeRun: { M: 30 } }],
  };
}
