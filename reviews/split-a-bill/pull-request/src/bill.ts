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

export interface Share {
  name: string;
  cents: number;
}

/** What each person's part of the bill is, in the order they're listed. */
export function splitEvenly({ totalCents, people }: Bill): Share[] {
  const each = Math.floor(totalCents / people.length);
  const leftoverCents = totalCents % people.length;
  return people.map((name, index) => ({
    name,
    cents: index < leftoverCents ? each + 1 : each,
  }));
}

/** What everyone else owes the one who paid. */
export function debtsOf(bill: Bill): Share[] {
  return splitEvenly(bill).filter(({ name, cents }) => name !== bill.paidBy && cents > 0);
}
