export interface Bill {
  /** In cents, so $12.50 is 1250. */
  totalCents: number;
  paidBy: string;
  /** Everyone who ate, with the one who paid. Nobody is on it twice. */
  people: string[];
}

export function newBill(totalCents: number, paidBy: string, people: string[]): Bill {
  if (!Number.isSafeInteger(totalCents) || totalCents <= 0) {
    throw new Error('A bill is a whole number of cents, and more than nothing');
  }
  if (new Set(people).size !== people.length) throw new Error('Somebody is on the bill twice');
  if (!people.includes(paidBy)) throw new Error('Whoever paid has to be on the bill');
  return { totalCents, paidBy, people };
}
