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
  const byProduct: Record<string, Record<string, number>> = {};
  for (const { product, month, cents } of sales) {
    const byMonth = (byProduct[product] ??= {});
    byMonth[month] = (byMonth[month] ?? 0) + cents;
  }
  const rows = Object.entries(byProduct).map(([product, byMonth]) => ({
    product,
    amounts: months.map((month) => byMonth[month] ?? 0),
  }));
  return { months, rows };
}
