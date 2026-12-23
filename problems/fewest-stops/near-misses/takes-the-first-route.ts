export type Connection = readonly [string, string];

export function findRoute(
  connections: readonly Connection[],
  from: string,
  to: string,
): string[] | null {
  const seen = new Set<string>();

  function search(station: string): string[] | null {
    if (station === to) return [station];
    seen.add(station);
    for (const [a, b] of connections) {
      const next = a === station ? b : b === station ? a : null;
      if (next === null || seen.has(next)) continue;
      const rest = search(next);
      if (rest) return [station, ...rest];
    }
    return null;
  }

  return search(from);
}
