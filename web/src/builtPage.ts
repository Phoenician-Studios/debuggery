import type { ReactNode } from 'react';
import type { KeyValueStore } from './bug-hunt/progress.ts';

/** A page that the build has already written into the HTML. */
export interface BuiltPage {
  address: string;
  /** Has to be ready to draw, because the first drawing must match the HTML. */
  render: (store: KeyValueStore) => ReactNode;
}
