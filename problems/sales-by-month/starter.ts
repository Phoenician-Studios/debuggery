export interface Sale {
  product: string;
  /** Such as `2027-01`. */
  month: string;
  cents: number;
}

export interface SalesTable {
  months: string[];
  rows: { product: string; amounts: number[] }[];
}

export function salesTable(sales: readonly Sale[]): SalesTable {
  throw new Error('Not written yet');
}
