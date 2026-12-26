import { useEffect, useState } from 'react';
import { openAddress, replaceAddress, useAddress } from '../addresses/currentAddress.ts';
import { filtersHref, parseFilters, type LevelFilters } from './filters.ts';

/** Safari refuses more than a hundred address changes in half a minute, so typing waits a moment. */
const typingPause = 300;

/**
 * The filters in the address. Picking one adds a step for the Back button. Typing doesn't, or going
 * back would take a press per letter.
 */
export function useFilters() {
  const address = useAddress();
  const saved = parseFilters(address);
  const [box, setBox] = useState({ search: saved.search, saved: saved.search });
  // Back, a link or "Clear" changed the search, so the box follows.
  if (box.saved !== saved.search) setBox({ search: saved.search, saved: saved.search });
  const filters = { ...saved, search: box.search };

  const href = filtersHref(filters);
  const { search } = filters;
  /** Puts what was typed in the address now. A click on a Level can't wait for the pause. */
  const saveSearch = () => {
    if (search.trim() === box.saved) return;
    setBox({ search, saved: search.trim() });
    replaceAddress(href);
  };
  // Every key press starts the wait again.
  useEffect(() => {
    const timer = setTimeout(saveSearch, typingPause);
    return () => clearTimeout(timer);
  });

  function changeFilters(changes: Partial<LevelFilters>) {
    const changed = { ...filters, ...changes };
    const isTyping = Object.keys(changes).join() === 'search';
    setBox({ search: changed.search, saved: box.saved });
    if (!isTyping) openAddress(filtersHref(changed));
  }

  return { filters, changeFilters, saveSearch };
}
