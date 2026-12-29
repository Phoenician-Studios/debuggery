import { unitCostCents } from './costing.ts';
import type { SizeRun, Style } from './types.ts';

export interface BuyLine {
  styleId: string;
  colorway: string;
  units: number;
  costCents: number;
}

export interface BuySummary {
  lines: BuyLine[];
  totalUnits: number;
  totalCostCents: number;
}

export function totalUnits(sizeRun: SizeRun): number {
  return Object.values(sizeRun).reduce((sum, units) => sum + units);
}

/** What the buying team orders: every active colorway of every approved style. */
export function buySummary(styles: Style[]): BuySummary {
  const lines: BuyLine[] = [];
  for (const style of styles.filter((each) => each.status === 'approved')) {
    const unitCost = unitCostCents(style.bom);
    for (const colorway of style.colorways.filter((each) => each.status === 'active')) {
      // Nothing to buy until the size split is agreed on.
      if (Object.keys(colorway.sizeRun).length === 0) continue;
      const units = totalUnits(colorway.sizeRun);
      lines.push({
        styleId: style.id,
        colorway: colorway.code,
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
