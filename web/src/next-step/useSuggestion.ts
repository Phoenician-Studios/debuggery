import { useEffect, useMemo, useState } from 'react';
import { inMemoryStore, type ClearableStore } from '../bug-hunt/progress.ts';
import { progressHref } from '../addresses/hrefs.ts';
import { loadChoice } from '../interview-plan/choice.ts';
import type { ItemId } from '../interview-plan/planItems.ts';
import { useIsTakenOver } from '../useIsTakenOver.ts';
import { loadSuggest, suggestSoFar } from './loadSuggest.ts';
import type { Suggestion } from './suggestion.ts';

const progress: Suggestion = { label: 'See your progress', href: progressHref };

/**
 * What to do after this page: the next one in its list, unless that was the last one or there's an
 * interview plan. Finding something else takes the titles of everything on the site, so those are
 * downloaded only then. It's undefined until they're here, so a page that the build writes has to
 * wait for `loadSuggest` first when it's the last in its list.
 */
export function useSuggestion(
  store: ClearableStore,
  currentId: ItemId,
  inList: Suggestion | undefined,
): Suggestion | undefined {
  const isTakenOver = useIsTakenOver();
  // A function given to a state setter is called, so it's stored inside an object.
  const [{ suggest }, setLoaded] = useState(() => ({ suggest: suggestSoFar() }));
  const [hasFailed, setHasFailed] = useState(false);
  const label = inList?.label;
  const href = inList?.href;
  const isInListEnough = href !== undefined && !(isTakenOver && loadChoice(store) !== null);
  const isMissing = !isInListEnough && !suggest;

  useEffect(() => {
    if (!isMissing) return undefined;
    let isGone = false;
    loadSuggest().then(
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
  }, [isMissing]);

  return useMemo(() => {
    const listed = label === undefined || href === undefined ? undefined : { label, href };
    if (isInListEnough) return listed;
    // The build doesn't know the reader, so it writes what somebody new would see.
    if (suggest) return suggest(isTakenOver ? store : inMemoryStore(), currentId, listed);
    return listed ?? (hasFailed ? progress : undefined);
  }, [store, currentId, label, href, isInListEnough, suggest, isTakenOver, hasFailed]);
}
