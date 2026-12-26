import { useEffect, useState } from 'react';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { progressHref } from '../addresses/hrefs.ts';
import { loadChoice } from '../interview-plan/choice.ts';
import type { ItemId } from '../interview-plan/planItems.ts';
import type { Suggestion } from './suggestion.ts';

const progress: Suggestion = { label: 'See your progress', href: progressHref };

/**
 * What to do after this page: the next one in its list, unless that was the last one or there's an
 * interview plan. Finding something else takes the titles of everything on the site, so those are
 * downloaded only then. It's undefined until they're here.
 */
export function useSuggestion(
  store: ClearableStore,
  currentId: ItemId,
  inList: Suggestion | undefined,
): Suggestion | undefined {
  const [found, setFound] = useState<Suggestion>();
  const label = inList?.label;
  const href = inList?.href;
  useEffect(() => {
    if (href !== undefined && loadChoice(store) === null) return undefined;
    const listed = label === undefined || href === undefined ? undefined : { label, href };
    let isGone = false;
    import('./suggest.ts')
      .then(({ suggest }) => suggest(store, currentId, listed))
      .catch(() => listed ?? progress)
      .then((suggestion) => {
        if (!isGone) setFound(suggestion);
      });
    return () => {
      isGone = true;
    };
  }, [store, currentId, label, href]);
  return found ?? inList;
}
