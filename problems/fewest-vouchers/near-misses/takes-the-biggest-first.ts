export function fewestVouchers(values: readonly number[], amount: number): number | undefined {
  let left = amount;
  let count = 0;
  for (const value of [...values].sort((a, b) => b - a)) {
    count += Math.floor(left / value);
    left %= value;
  }
  return left === 0 ? count : undefined;
}
