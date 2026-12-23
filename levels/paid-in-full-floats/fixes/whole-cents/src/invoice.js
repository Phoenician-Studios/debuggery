/**
 * Whether an invoice has been paid off. Customers can split a bill across
 * several cards, so there can be any number of payments. Amounts are dollars,
 * as the payments API sends them, e.g. 19.99.
 */
export function isPaidInFull(paymentsInDollars, invoiceTotalInDollars) {
  const toCents = (dollars) => Math.round(dollars * 100);
  const paidCents = paymentsInDollars.reduce((sum, amount) => sum + toCents(amount), 0);
  return paidCents >= toCents(invoiceTotalInDollars);
}
