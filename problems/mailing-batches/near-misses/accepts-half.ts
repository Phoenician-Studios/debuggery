export function toBatches<T>(items: readonly T[], size: number): T[][] {
  if (size < 1) throw new RangeError('Bad batch size');
  const batches: T[][] = [];
  for (let start = 0; start < items.length; start += size) {
    batches.push(items.slice(start, start + size));
  }
  return batches;
}
