export function toBatches<T>(items: readonly T[], size: number): T[][] {
  if (!Number.isInteger(size) || size < 1) throw new RangeError('Bad batch size');
  const remaining = items as T[];
  const batches: T[][] = [];
  while (remaining.length > 0) batches.push(remaining.splice(0, size));
  return batches;
}
