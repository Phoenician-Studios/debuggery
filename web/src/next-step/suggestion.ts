import type { ItemId } from '../catalog/itemId.ts';
import type { ClearableStore } from '../storage/store.ts';

/** Where a finished page leads, as its button says it. */
export interface Suggestion {
  label: string;
  href: string;
}

/** Finds what to do after a page. `inList` is the next one in the page's own list, if there is one. */
export type Suggest = (
  store: ClearableStore,
  currentId: ItemId,
  inList: Suggestion | undefined,
) => Suggestion;
