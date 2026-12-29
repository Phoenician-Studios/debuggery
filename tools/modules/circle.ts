/** A circle is found from each of its members. Always starting at the same one makes them equal. */
export function circleFrom(names: readonly string[]): string[] {
  const start = names.indexOf(names.toSorted()[0] ?? '');
  const inOrder = [...names.slice(start), ...names.slice(0, start)];
  return [...inOrder, ...inOrder.slice(0, 1)];
}
