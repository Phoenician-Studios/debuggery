/**
 * Whether an invoice has been paid off. Customers can split a bill across
 * several cards, so there can be any number of payments. Amounts are dollars,
 * as the payments API sends them, e.g. 19.99.
 */
export function isPaidInFull(paymentsInDollars, invoiceTotalInDollars) {
  const paid = paymentsInDollars.reduce((sum, amount) => sum + amount, 0);
  // @probe paid "total paid": paid
  const paidInFull = paid >= invoiceTotalInDollars; // @fault
  // @probe compared "paid >= invoice total": paidInFull
  return paidInFull;
}
