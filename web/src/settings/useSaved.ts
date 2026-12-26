import { useSyncExternalStore } from 'react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

const listeners = new Set<() => void>();

/** Calls back after `tellOthers`, and when another tab has saved something. */
function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener('storage', onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onChange);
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
