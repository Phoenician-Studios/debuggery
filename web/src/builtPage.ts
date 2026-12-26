import type { ReactNode } from 'react';
import type { Route } from './addresses/route.ts';
import type { KeyValueStore } from './bug-hunt/progress.ts';

/** A page that the build has already written into the HTML. */
export interface BuiltPage {
  address: string;
  /**
   * Has to be ready to draw, because the first drawing must match the HTML. The route can say more
   * than the address of the HTML, such as the language of the code.
   */
  render: (store: KeyValueStore, route: Route) => ReactNode;
}
