import { useSyncExternalStore } from 'react';
import type { KeyValueStore } from './store.ts';

const listeners = new Set<() => void>();

/**
 * Calls back after `tellOthers`, and when another tab has saved something. The Back button can bring
 * a page back as it was left, and it hears nothing while it's away, so then it looks again too.
 */
function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  window.addEventListener('pageshow', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
    window.removeEventListener('pageshow', onChange);
  };
}

/** Lets everything on the page that shows a saved choice read it again. */
export function tellOthers(): void {
  for (const onChange of listeners) onChange();
}

/** What `read` finds in the store, kept up to date here and in the player's other tabs. */
export function useSaved<Value extends string | boolean | undefined>(
  store: KeyValueStore,
  read: (store: KeyValueStore) => Value,
): Value {
  const readNow = () => read(store);
  return useSyncExternalStore(subscribe, readNow, readNow);
}
