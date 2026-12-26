/**
 * The first item after this one that isn't done. It goes back to any that were skipped, and it's
 * undefined once the others are all done.
 */
export function nextInList<Item extends { id: string }>(
  items: readonly Item[],
  currentId: string,
  isDone: (id: string) => boolean,
): Item | undefined {
  const after = items.findIndex(({ id }) => id === currentId) + 1;
  return [...items.slice(after), ...items.slice(0, after)].find(
    ({ id }) => id !== currentId && !isDone(id),
  );
}
