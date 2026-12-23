export type Connection = readonly [string, string];

function neighborsOf(connections: readonly Connection[]): Map<string, string[]> {
  const neighbors = new Map<string, string[]>();
  const add = (station: string, neighbor: string) => {
    const known = neighbors.get(station);
    if (known) known.push(neighbor);
    else neighbors.set(station, [neighbor]);
  };
  for (const [a, b] of connections) {
    add(a, b);
    add(b, a);
  }
  return neighbors;
}

export function findRoute(
  connections: readonly Connection[],
  from: string,
  to: string,
): string[] | null {
  const neighbors = neighborsOf(connections);
  const cameFrom = new Map<string, string | null>([[from, null]]);

  // The loop also visits stations added along the way, nearest first.
  for (const station of cameFrom.keys()) {
    if (station === to) break;
    for (const next of neighbors.get(station) ?? []) {
      if (!cameFrom.has(next)) cameFrom.set(next, station);
    }
  }
  if (!cameFrom.has(to)) return null;

  const route: string[] = [];
  let station: string | null = to;
  while (station !== null) {
    route.push(station);
    station = cameFrom.get(station) ?? null;
  }
  return route.reverse();
}
