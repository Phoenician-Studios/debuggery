export type Connection = readonly [string, string];

function neighboursOf(connections: readonly Connection[]): Map<string, string[]> {
  const neighbours = new Map<string, string[]>();
  const add = (station: string, neighbour: string) => {
    const known = neighbours.get(station);
    if (known) known.push(neighbour);
    else neighbours.set(station, [neighbour]);
  };
  for (const [a, b] of connections) {
    add(a, b);
    add(b, a);
  }
  return neighbours;
}

export function findRoute(
  connections: readonly Connection[],
  from: string,
  to: string,
): string[] | null {
  const neighbours = neighboursOf(connections);
  const cameFrom = new Map<string, string | null>([[from, null]]);

  // The loop also visits stations added along the way, nearest first.
  for (const station of cameFrom.keys()) {
    if (station === to) break;
    for (const next of neighbours.get(station) ?? []) {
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
