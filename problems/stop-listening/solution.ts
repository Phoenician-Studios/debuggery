export type Listener = (message: string) => void;

export interface Announcer {
  /** Adds a listener and returns a function that removes it again. */
  listen: (listener: Listener) => () => void;
  announce: (message: string) => void;
}

export function createAnnouncer(): Announcer {
  let entries: readonly { listener: Listener }[] = [];

  return {
    listen: (listener) => {
      const entry = { listener };
      entries = [...entries, entry];
      return () => {
        entries = entries.filter((other) => other !== entry);
      };
    },
    announce: (message) => {
      // Adding or removing makes a new list, so this loop isn't affected.
      for (const { listener } of entries) listener(message);
    },
  };
}
