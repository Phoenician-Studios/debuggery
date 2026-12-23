/**
 * Sorts items by their place in `order`, the ids listed in `<folder>/order.json`. Every item needs
 * one place, so a new one can't join the site without somebody deciding where it goes.
 */
export function inOrder<Item extends { id: string }>(
  items: readonly Item[],
  order: readonly string[],
  folder: string,
): Item[] {
  const ids = items.map(({ id }) => id);
  const problems = [
    ...ids.filter((id) => !order.includes(id)).map((id) => `${id} is missing`),
    ...order.filter((id) => !ids.includes(id)).map((id) => `${id} doesn't exist`),
    ...order.filter((id, place) => order.indexOf(id) !== place).map((id) => `${id} is there twice`),
  ];
  if (problems.length > 0) throw new Error(`${folder}/order.json: ${problems.join(', ')}`);
  return items.toSorted((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
}
