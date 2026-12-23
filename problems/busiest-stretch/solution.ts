export function busiestStretch(visits: readonly number[], minutes: number): number {
  const sorted = visits.toSorted((a, b) => a - b);
  let start = 0;
  let busiest = 0;

  for (const [end, visit] of sorted.entries()) {
    while (visit - sorted[start] >= minutes) start += 1;
    busiest = Math.max(busiest, end - start + 1);
  }
  return busiest;
}
