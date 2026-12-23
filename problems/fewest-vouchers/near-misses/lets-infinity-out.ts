export function fewestVouchers(values: readonly number[], amount: number): number | undefined {
  const fewest = [0];
  for (let part = 1; part <= amount; part += 1) {
    const options = values.map((value) => (fewest[part - value] ?? Infinity) + 1);
    fewest[part] = Math.min(...options);
  }
  return fewest[amount];
}
