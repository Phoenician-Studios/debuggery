/**
 * How deep some pages go into their subject, from first to last. It says how hard the material is,
 * not how good the reader is: somebody with years of Java can still be new to React.
 */
export const depths = ['basics', 'everyday', 'deep'] as const;

export type Depth = (typeof depths)[number];

/** Whether pages in this order never go back to something easier. */
export function getsNoEasier(order: readonly Depth[]): boolean {
  const places = order.map((depth) => depths.indexOf(depth));
  return places.every((place, index) => index === 0 || place >= (places[index - 1] ?? 0));
}
