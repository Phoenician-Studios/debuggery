import { useState } from 'react';

const stateKey = 'learnSearch';

/** What's in the search box. The browser's history keeps it, so Back returns to the results. */
export function useSearch(): [string, (search: string) => void] {
  const [search, setSearch] = useState(savedSearch);
  return [
    search,
    (newSearch) => {
      setSearch(newSearch);
      window.history.replaceState({ ...window.history.state, [stateKey]: newSearch }, '');
    },
  ];
}

function savedSearch(): string {
  const state: unknown = window.history.state;
  if (typeof state !== 'object' || state === null || !(stateKey in state)) return '';
  const search = state[stateKey];
  return typeof search === 'string' ? search : '';
}
