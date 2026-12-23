export function fewestVouchers(values: readonly number[], amount: number): number | undefined {
  // fewest[n] is the answer for the amount n. Infinity means that it can't be paid.
  const fewest = [0];
  for (let part = 1; part <= amount; part += 1) {
    const options = values.map((value) => (fewest[part - value] ?? Infinity) + 1);
    fewest[part] = Math.min(...options);
  }
  const answer = fewest[amount] ?? Infinity;
  return answer === Infinity ? undefined : answer;
}
