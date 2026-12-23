export function busiestStretch(visits: readonly number[], minutes: number): number {
  const counts = new Map<number, number>();
  for (const visit of visits) {
    const block = Math.floor(visit / minutes);
    counts.set(block, (counts.get(block) ?? 0) + 1);
  }
  return Math.max(0, ...counts.values());
}
