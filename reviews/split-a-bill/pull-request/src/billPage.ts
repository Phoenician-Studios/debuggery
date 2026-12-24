import { debtsOf, type Bill } from './bill.ts';

function dollars(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** The lines under a bill, such as "Ben owes Ana $4.17". The page shows them as plain text. */
export function debtLines(bill: Bill): string[] {
  const debts = debtsOf(bill);
  if (debts.length === 0) return ['Nobody owes anything'];
  return debts.map(({ name, cents }) => `${name} owes ${bill.paidBy} ${dollars(cents)}`);
}
