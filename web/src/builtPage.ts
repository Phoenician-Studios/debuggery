import type { ReactNode } from 'react';
import type { Route } from './addresses/route.ts';
import type { ClearableStore } from './bug-hunt/progress.ts';

/** A page that the build has already written into the HTML. */
export interface BuiltPage {
  address: string;
  /** Other addresses that it shows by itself, such as the same lesson in another language. */
  alsoAt?: readonly string[];
  /** Has to be ready to draw, because the first drawing must match the HTML. */
  render: (visit: Visit) => ReactNode;
}

/** What only the app knows about the page that's open. */
export interface Visit {
  store: ClearableStore;
  /** Can say something else than the address of the HTML, such as another language. */
  route: Route;
  /** To call once new progress is in the store. */
  onProgress: () => void;
}

/** Whether the page is still the one to show, now that this is the address. */
export function isAt({ address, alsoAt = [] }: BuiltPage, current: string): boolean {
  const [page = ''] = current.split('#');
  return page === address || alsoAt.includes(page);
}
