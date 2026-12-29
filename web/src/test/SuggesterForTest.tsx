import type { ReactNode } from 'react';
import { SuggesterContext } from '../next-step/suggesterContext.ts';
import { suggester } from '../suggestions/suggester.ts';

/** Provides what finds the next step, the way the app does, for a test that shows one page alone. */
export function SuggesterForTest({ children }: { children: ReactNode }) {
  return <SuggesterContext value={suggester}>{children}</SuggesterContext>;
}
