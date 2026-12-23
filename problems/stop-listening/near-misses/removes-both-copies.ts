export type Listener = (message: string) => void;

export interface Announcer {
  /** Adds a listener and returns a function that removes it again. */
  listen: (listener: Listener) => () => void;
  announce: (message: string) => void;
}

export function createAnnouncer(): Announcer {
  let listeners: readonly Listener[] = [];
  return {
    listen: (listener) => {
      listeners = [...listeners, listener];
      return () => {
        listeners = listeners.filter((other) => other !== listener);
      };
    },
    announce: (message) => {
      for (const listener of listeners) listener(message);
    },
  };
}
