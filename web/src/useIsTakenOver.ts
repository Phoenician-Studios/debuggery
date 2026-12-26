import { useSyncExternalStore, type CSSProperties } from 'react';

const neverChanges = () => () => undefined;

/**
 * False while the build writes a page and while the app first matches that HTML, then true. Whatever
 * depends on the reader waits for it, because the build doesn't know them. In a page that the app
 * draws itself it's true from the start.
 */
export function useIsTakenOver(): boolean {
  return useSyncExternalStore(
    neverChanges,
    () => true,
    () => false,
  );
}

/** For a control, which does nothing until the app is running. Until then it only keeps its place. */
export function useControlStyle(): CSSProperties | undefined {
  return useIsTakenOver() ? undefined : { visibility: 'hidden' };
}
