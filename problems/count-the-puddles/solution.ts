export function countPuddles(floor: readonly string[]): number {
  const seen = new Set<string>();
  const isNew = (row: number, column: number) =>
    floor[row]?.[column] === '~' && !seen.has(`${row},${column}`);

  let puddles = 0;
  for (let row = 0; row < floor.length; row += 1) {
    for (let column = 0; column < (floor[row]?.length ?? 0); column += 1) {
      if (!isNew(row, column)) continue;
      puddles += 1;
      seen.add(`${row},${column}`);
      const toVisit = [{ row, column }];
      for (let square = toVisit.pop(); square; square = toVisit.pop()) {
        for (const next of neighboursOf(square)) {
          if (!isNew(next.row, next.column)) continue;
          seen.add(`${next.row},${next.column}`);
          toVisit.push(next);
        }
      }
    }
  }
  return puddles;
}

function neighboursOf({ row, column }: { row: number; column: number }) {
  return [
    { row: row - 1, column },
    { row: row + 1, column },
    { row, column: column - 1 },
    { row, column: column + 1 },
  ];
}
