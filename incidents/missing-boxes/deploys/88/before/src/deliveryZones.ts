/** The van that delivers to each neighborhood. */
const vans: Record<string, string> = {
  Eastgate: 'east van',
  Harbor: 'harbor van',
  Northside: 'north van',
  Westfield: 'west van',
};

/** The van for a neighborhood, or undefined if none of them go there. */
export function vanFor(neighborhood: string): string | undefined {
  return vans[neighborhood];
}
