import type { BomLine } from './types.ts';

/** What the materials for one garment cost, to the nearest cent. */
export function unitCostCents(bom: BomLine[]): number {
  return Math.round(bom.reduce((sum, line) => sum + line.quantity * line.unitCostCents, 0));
}

/**
 * The wholesale price that gives the merchandising team their target margin.
 * targetMargin is a fraction: 0.6 means 60% of the price is profit.
 */
export function wholesalePriceCents(unitCost: number, targetMargin: number): number {
  return Math.round(unitCost / (1 - targetMargin));
}

/** The share of the price that is profit, as a fraction. */
export function marginOf(priceCents: number, unitCost: number): number {
  return (priceCents - unitCost) / priceCents;
}
