/** The part of the browser's Storage API this needs, so tests can pass a plain object. */
export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

/** A store that can also say what it holds and let go of it, which a reset needs. */
export interface ClearableStore extends KeyValueStore {
  keys: () => string[];
  removeItem: (key: string) => void;
}

/**
 * The browser's localStorage, or a throwaway in-memory store when the browser blocks it.
 * Some privacy settings make merely reading window.localStorage throw a SecurityError.
 */
export function browserStore(): ClearableStore {
  try {
    return keepingFailedWrites(window.localStorage);
  } catch {
    return inMemoryStore();
  }
}

/**
 * Remembers what the browser had no room to store until the page closes, so that reading it back
 * gives the new value. Once another tab changes the stored value, that one counts again.
 */
export function keepingFailedWrites(
  storage: KeyValueStore & Pick<Storage, 'removeItem'>,
): ClearableStore {
  const failed = new Map<string, { value: string; storedInstead: string | null }>();
  return {
    getItem: (key) => {
      const stored = storage.getItem(key);
      const write = failed.get(key);
      return write && write.storedInstead === stored ? write.value : stored;
    },
    setItem: (key, value) => {
      try {
        storage.setItem(key, value);
        failed.delete(key);
      } catch {
        failed.set(key, { value, storedInstead: storage.getItem(key) });
      }
    },
    // The browser lists what it has stored as the storage's own properties.
    keys: () => [...Object.keys(storage), ...failed.keys()],
    removeItem: (key) => {
      storage.removeItem(key);
      failed.delete(key);
    },
  };
}

export function inMemoryStore(): ClearableStore {
  const values = new Map<string, string>();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    keys: () => [...values.keys()],
    removeItem: (key) => void values.delete(key),
  };
}
