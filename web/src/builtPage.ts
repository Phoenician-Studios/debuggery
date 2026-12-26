import type { ReactNode } from 'react';
import type { Route } from './addresses/route.ts';
import type { ClearableStore } from './bug-hunt/progress.ts';

/** A page that the build has already written into the HTML. */
export interface BuiltPage {
  address: string;
  /** Has to be ready to draw, because the first drawing must match the HTML. */
  render: (visit: Visit) => ReactNode;
}

/** What only the app knows about the page that's open. */
export interface Visit {
  store: ClearableStore;
  /** Can say more than the address of the HTML, such as the language of the code. */
  route: Route;
  /** To call once new progress is in the store. */
  onProgress: () => void;
}
