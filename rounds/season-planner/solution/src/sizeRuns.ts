import { unitCostCents } from './costing.ts';
import type { SizeRun, Style } from './types.ts';

export interface BuyLine {
  styleId: string;
  colourway: string;
  units: number;
  costCents: number;
}

export interface BuySummary {
  lines: BuyLine[];
  totalUnits: number;
  totalCostCents: number;
}

export function totalUnits(sizeRun: SizeRun): number {
  return Object.values(sizeRun).reduce((sum, units) => sum + units, 0);
}

/** What the buying team orders: every active colourway of every approved style. */
export function buySummary(styles: Style[]): BuySummary {
  const lines: BuyLine[] = [];
  for (const style of styles.filter((each) => each.status === 'approved')) {
    const unitCost = unitCostCents(style.bom);
    for (const colourway of style.colourways.filter((each) => each.status === 'active')) {
      const units = totalUnits(colourway.sizeRun);
      lines.push({
        styleId: style.id,
        colourway: colourway.code,
        units,
        costCents: units * unitCost,
      });
    }
  }
  return {
    lines,
    totalUnits: lines.reduce((sum, line) => sum + line.units, 0),
    totalCostCents: lines.reduce((sum, line) => sum + line.costCents, 0),
  };
}
