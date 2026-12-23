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
  const rows = [...new Set(sales.map(({ product }) => product))].map((product) => {
    const own = sales.filter((sale) => sale.product === product);
    const amounts = months
      .map((month) => own.filter((sale) => sale.month === month))
      .filter((inMonth) => inMonth.length > 0)
      .map((inMonth) => inMonth.reduce((sum, { cents }) => sum + cents, 0));
    return { product, amounts };
  });
  return { months, rows };
}
