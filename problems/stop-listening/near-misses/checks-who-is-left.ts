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
      for (const entry of entries) {
        if (entries.includes(entry)) entry.listener(message);
      }
    },
  };
}
