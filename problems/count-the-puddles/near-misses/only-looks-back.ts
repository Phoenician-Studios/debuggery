export function countPuddles(floor: readonly string[]): number {
  let puddles = 0;
  for (let row = 0; row < floor.length; row += 1) {
    for (let column = 0; column < (floor[row]?.length ?? 0); column += 1) {
      if (floor[row]?.[column] !== '~') continue;
      const isWetAbove = floor[row - 1]?.[column] === '~';
      const isWetBefore = floor[row]?.[column - 1] === '~';
      if (!isWetAbove && !isWetBefore) puddles += 1;
    }
  }
  return puddles;
}
