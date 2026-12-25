type Roads = Readonly<Record<string, Readonly<Record<string, number>>>>;

interface Best {
  distance: number;
  from?: string;
}

function shortestPaths(roads: Roads, start: string): Map<string, Best> {
  const best = new Map<string, Best>([[start, { distance: 0 }]]);
  const settled = new Set<string>();
  for (;;) {
    const nearest = nearestOf(best, settled);
    if (nearest === undefined) return best;
    settled.add(nearest);
    const soFar = best.get(nearest)?.distance ?? 0;
    for (const [next, length] of Object.entries(roads[nearest])) {
      const distance = soFar + length;
      if (distance < (best.get(next)?.distance ?? Infinity)) {
        best.set(next, { distance, from: nearest });
      }
    }
  }
}

function nearestOf(best: ReadonlyMap<string, Best>, settled: ReadonlySet<string>) {
  let nearest: string | undefined;
  let shortest = Infinity;
  for (const [place, { distance }] of best) {
    if (!settled.has(place) && distance < shortest) [nearest, shortest] = [place, distance];
  }
  return nearest;
}

function pathTo(place: string, best: ReadonlyMap<string, Best>): string {
  const from = best.get(place)?.from;
  return from === undefined ? place : `${pathTo(from, best)}, ${place}`;
}

const roads: Roads = {
  Ashford: { Brook: 4, Clay: 1 },
  Brook: { Dunmore: 5 },
  Clay: { Brook: 2, Dunmore: 8 },
  Dunmore: {},
  Elm: { Ashford: 3 },
};
const best = shortestPaths(roads, 'Ashford');
for (const place of Object.keys(roads)) {
  const found = best.get(place);
  console.log(
    found ? `${place}, ${found.distance} km: ${pathTo(place, best)}` : `${place}: no way there`,
  );
}
