import { useEffect, useState } from 'react';
import { replaceHash, useHash } from '../bug-hunt/useHashRoute.ts';
import { filtersHref, parseFilters, type LevelFilters } from './filters.ts';

/** Safari refuses more than a hundred address changes in half a minute, so typing waits a moment. */
const typingPause = 300;

/**
 * The filters in the address. Picking one adds a step for the Back button. Typing doesn't, or going
 * back would take a press per letter.
 */
export function useFilters(): [LevelFilters, (changes: Partial<LevelFilters>) => void] {
  const hash = useHash();
  const saved = parseFilters(hash);
  const [box, setBox] = useState({ search: saved.search, saved: saved.search });
  // Back, a link or "Clear" changed the search, so the box follows.
  if (box.saved !== saved.search) setBox({ search: saved.search, saved: saved.search });
  const filters = { ...saved, search: box.search };

  const href = filtersHref(filters);
  const { search } = filters;
  useEffect(() => {
    if (search.trim() === box.saved) return undefined;
    const timer = setTimeout(() => {
      setBox({ search, saved: search.trim() });
      replaceHash(href);
    }, typingPause);
    return () => clearTimeout(timer);
  }, [search, box.saved, href]);

  return [
    filters,
    (changes) => {
      const changed = { ...filters, ...changes };
      const isTyping = Object.keys(changes).join() === 'search';
      setBox({ search: changed.search, saved: box.saved });
      if (!isTyping) window.location.hash = filtersHref(changed);
    },
  ];
}
