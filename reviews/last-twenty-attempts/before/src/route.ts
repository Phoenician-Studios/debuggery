/** A way up the wall. */
export interface Route {
  name: string;
  /** How many holds it has. The last one is the top. */
  holds: number;
}

export function routeLine({ name, holds }: Route): string {
  return `${name}, ${holds} holds`;
}
