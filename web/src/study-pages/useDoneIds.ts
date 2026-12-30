import type { ItemId } from '../catalog/itemId.ts';
import type { ClearableStore } from '../storage/store.ts';
import { useSaved } from '../storage/useSaved.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { finishedIn } from './finished.ts';

/**
 * Which of these pages are done, also when the reader finishes one in another tab. None are in the
 * HTML that the build writes, because it doesn't know the reader.
 */
export function useDoneIds(store: ClearableStore, ids: readonly ItemId[]): readonly string[] {
  const isTakenOver = useIsTakenOver();
  // As text, because React compares what it gets each time.
  const done = useSaved(store, () => {
    const { isDone } = finishedIn(store);
    return ids.filter((id) => isDone({ id })).join(' ');
  });
  return isTakenOver ? done.split(' ') : [];
}
