import { useMediaQuery } from '../useMediaQuery.ts';

/** Whether the desk has a column of its own beside the work. The width is the one in workspace.css. */
export function useHasDeskColumn(): boolean {
  return useMediaQuery('(min-width: 76rem)');
}
