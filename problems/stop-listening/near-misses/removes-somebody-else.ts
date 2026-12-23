export type Listener = (message: string) => void;

export interface Announcer {
  /** Adds a listener and returns a function that removes it again. */
  listen: (listener: Listener) => () => void;
  announce: (message: string) => void;
}

export function createAnnouncer(): Announcer {
  const entries: { listener: Listener }[] = [];
  return {
    listen: (listener) => {
      const entry = { listener };
      entries.push(entry);
      return () => {
        entries.splice(entries.indexOf(entry), 1);
      };
    },
    announce: (message) => {
      for (const { listener } of [...entries]) listener(message);
    },
  };
}
