import { use, useEffect, useMemo, useState } from 'react';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { progressHref } from '../addresses/hrefs.ts';
import type { ItemId } from '../catalog/itemId.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { SuggesterContext } from './suggesterContext.ts';
import type { Suggestion } from './suggestion.ts';

const progress: Suggestion = { label: 'See your progress', href: progressHref };

/**
 * What to do after this page: the next one in its list, unless that was the last one, or somebody is
 * on a Path or has an interview plan. Finding something else takes the titles of everything on the site, so those are
 * downloaded only then. It's undefined until they're here, so a page that the build writes has to
 * wait for the suggester's `load` first when it's the last in its list.
 */
export function useSuggestion(
  store: ClearableStore,
  currentId: ItemId,
  inList: Suggestion | undefined,
): Suggestion | undefined {
  const suggester = use(SuggesterContext);
  const isTakenOver = useIsTakenOver();
  // A function given to a state setter is called, so it's stored inside an object.
  const [{ suggest }, setLoaded] = useState(() => ({ suggest: suggester?.soFar() }));
  const [hasFailed, setHasFailed] = useState(false);
  const label = inList?.label;
  const href = inList?.href;
  const isInListEnough = href !== undefined && !(isTakenOver && suggester?.hasOwnOrder(store));
  const isMissing = !isInListEnough && !suggest;

  useEffect(() => {
    if (!isMissing || !suggester) return undefined;
    let isGone = false;
    suggester.load().then(
      (arrived) => {
        if (!isGone) setLoaded({ suggest: arrived });
      },
      () => {
        if (!isGone) setHasFailed(true);
      },
    );
    return () => {
      isGone = true;
    };
  }, [isMissing, suggester]);

  return useMemo(() => {
    const listed = label === undefined || href === undefined ? undefined : { label, href };
    if (isInListEnough) return listed;
    // The build doesn't know the reader, so it writes what somebody new would see.
    if (suggest) return suggest(isTakenOver ? store : inMemoryStore(), currentId, listed);
    return listed ?? (hasFailed || !suggester ? progress : undefined);
  }, [store, currentId, label, href, isInListEnough, suggest, isTakenOver, hasFailed, suggester]);
}
