export type Connection = readonly [string, string];

export function findRoute(
  connections: readonly Connection[],
  from: string,
  to: string,
): string[] | null {
  const neighbors = new Map<string, string[]>();
  for (const [a, b] of connections) neighbors.set(a, [...(neighbors.get(a) ?? []), b]);

  const cameFrom = new Map<string, string | null>([[from, null]]);
  for (const station of cameFrom.keys()) {
    for (const next of neighbors.get(station) ?? []) {
      if (!cameFrom.has(next)) cameFrom.set(next, station);
    }
  }
  if (!cameFrom.has(to)) return null;

  const route: string[] = [];
  let station: string | null = to;
  while (station !== null) {
    route.unshift(station);
    station = cameFrom.get(station) ?? null;
  }
  return route;
}
