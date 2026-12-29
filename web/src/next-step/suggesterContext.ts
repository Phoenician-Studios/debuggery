import { createContext } from 'react';
import type { ClearableStore } from '../storage/store.ts';
import type { Suggest } from './suggestion.ts';

/** Finds the next step when the list a page is in can't say it. That takes knowing the whole site. */
export interface Suggester {
  /** Whether somebody is on a Path or has an interview plan, which can lead elsewhere than the list. */
  hasOwnOrder: (store: ClearableStore) => boolean;
  /** Downloads what finds it, which takes the titles of everything on the site. */
  load: () => Promise<Suggest>;
  /** What `load` brought, if it's here already. */
  soFar: () => Suggest | undefined;
}

/** The app provides it, because it's above every page. Without it, a page goes by its list alone. */
export const SuggesterContext = createContext<Suggester | null>(null);
