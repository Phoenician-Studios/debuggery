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
  const months = [...new Set(sales.map(({ month }) => month))].sort();

  const byProduct = new Map<string, Map<string, number>>();
  for (const { product, month, cents } of sales) {
    const byMonth = byProduct.get(product) ?? new Map<string, number>();
    byMonth.set(month, (byMonth.get(month) ?? 0) + cents);
    byProduct.set(product, byMonth);
  }

  const rows = [...byProduct].map(([product, byMonth]) => ({
    product,
    amounts: months.map((month) => byMonth.get(month) ?? 0),
  }));
  return { months, rows };
}
