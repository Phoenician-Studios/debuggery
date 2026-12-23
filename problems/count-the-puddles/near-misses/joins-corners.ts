export function countPuddles(floor: readonly string[]): number {
  const seen = new Set<string>();
  let puddles = 0;
  for (let row = 0; row < floor.length; row += 1) {
    for (let column = 0; column < (floor[row]?.length ?? 0); column += 1) {
      if (floor[row]?.[column] !== '~' || seen.has(`${row},${column}`)) continue;
      puddles += 1;
      seen.add(`${row},${column}`);
      const toVisit = [[row, column] as const];
      for (let square = toVisit.pop(); square; square = toVisit.pop()) {
        for (const down of [-1, 0, 1]) {
          for (const right of [-1, 0, 1]) {
            const next = [square[0] + down, square[1] + right] as const;
            if (floor[next[0]]?.[next[1]] !== '~' || seen.has(next.join())) continue;
            seen.add(next.join());
            toVisit.push(next);
          }
        }
      }
    }
  }
  return puddles;
}
