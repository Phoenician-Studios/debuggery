import type { ResultTable } from './resultTable.ts';

export type Row = ResultTable['rows'][number];

/** For each value of a row, whether it's marked as different. */
export type Marks = readonly boolean[];

export const asKey = (row: Row) => JSON.stringify(row);

/**
 * Marks what's different, wherever the rows are. Equal rows go together first. Of the others, the
 * ones that share the most values do, so that one wrong value is one mark and not a whole row.
 * Only the first rows of `received` are shown, and the ones after them aren't worth pairing.
 */
export function markDifferences(wanted: readonly Row[], received: readonly Row[], shown: number) {
  const wantedMarks = wanted.map((row) => row.map(() => true));
  const receivedMarks = received.map((row) => row.map(() => true));

  const places = new Map<string, number[]>();
  received.forEach((row, index) => {
    const same = places.get(asKey(row));
    if (same) same.push(index);
    else places.set(asKey(row), [index]);
  });
  const missing: number[] = [];
  wanted.forEach((row, index) => {
    const place = places.get(asKey(row))?.shift();
    if (place === undefined) {
      missing.push(index);
    } else {
      wantedMarks[index] = row.map(() => false);
      receivedMarks[place] = row.map(() => false);
    }
  });

  const extra = [...places.values()].flat().filter((index) => index < shown);
  for (const { from, to, differs } of pairUp(missing, extra, (from, to) =>
    differences(wanted[from] ?? [], received[to] ?? []),
  )) {
    wantedMarks[from] = differs;
    receivedMarks[to] = differs;
  }
  return { wanted: wantedMarks, received: receivedMarks };
}

const differences = (one: Row, other: Row) => one.map((value, column) => value !== other[column]);

/** Pairs the rows that are most alike. Rows that share nothing stay on their own. */
function pairUp(
  missing: readonly number[],
  extra: readonly number[],
  compare: (from: number, to: number) => boolean[],
) {
  const paired = { from: new Set<number>(), to: new Set<number>() };
  return missing
    .flatMap((from) => extra.map((to) => ({ from, to, differs: compare(from, to) })))
    .filter(({ differs }) => differs.includes(false))
    .toSorted((one, other) => byLikeness(one.differs, other.differs))
    .filter(({ from, to }) => {
      if (paired.from.has(from) || paired.to.has(to)) return false;
      paired.from.add(from);
      paired.to.add(to);
      return true;
    });
}

/** The fewest differences first. With as many, the first columns decide, because names are there. */
function byLikeness(one: Marks, other: Marks): number {
  const count = (marks: Marks) => marks.filter(Boolean).length;
  return count(one) - count(other) || other.indexOf(true) - one.indexOf(true);
}
