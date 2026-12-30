export function busiestStretch(visits: readonly number[], minutes: number): number {
  let busiest = 0;
  for (const first of visits) {
    const stretch = visits.filter((visit) => visit >= first && visit < first + minutes);
    busiest = Math.max(busiest, stretch.length);
  }
  return busiest;
}
