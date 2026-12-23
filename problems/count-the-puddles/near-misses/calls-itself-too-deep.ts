export function countPuddles(floor: readonly string[]): number {
  const seen = new Set<string>();
  const spread = (row: number, column: number): void => {
    if (floor[row]?.[column] !== '~' || seen.has(`${row},${column}`)) return;
    seen.add(`${row},${column}`);
    spread(row - 1, column);
    spread(row + 1, column);
    spread(row, column - 1);
    spread(row, column + 1);
  };

  let puddles = 0;
  for (let row = 0; row < floor.length; row += 1) {
    for (let column = 0; column < (floor[row]?.length ?? 0); column += 1) {
      if (floor[row]?.[column] !== '~' || seen.has(`${row},${column}`)) continue;
      puddles += 1;
      spread(row, column);
    }
  }
  return puddles;
}
