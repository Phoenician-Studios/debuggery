export function fewestVouchers(values: readonly number[], amount: number): number | undefined {
  const fewest = Array.from({ length: amount + 1 }, () => Infinity);
  fewest[0] = 0;
  for (const value of values) {
    for (let part = amount; part >= value; part -= 1) {
      fewest[part] = Math.min(fewest[part] ?? Infinity, (fewest[part - value] ?? Infinity) + 1);
    }
  }
  const answer = fewest[amount] ?? Infinity;
  return answer === Infinity ? undefined : answer;
}
