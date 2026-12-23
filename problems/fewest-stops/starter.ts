export type Connection = readonly [string, string];

export function findRoute(
  connections: readonly Connection[],
  from: string,
  to: string,
): string[] | null {
  throw new Error('Not written yet');
}
