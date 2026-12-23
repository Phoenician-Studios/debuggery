/** Hears about errors nothing caught, which only the surrounding environment can see. */
export interface StrayErrors {
  listen: (listener: (error: unknown) => void) => void;
  /** Resolves in a later task, once every error so far has reached the listener. */
  caughtUp: () => Promise<void>;
}

/** For runs outside a Worker, where Node deals with stray errors itself. */
export const ignoreStrayErrors: StrayErrors = {
  listen: () => undefined,
  caughtUp: () => new Promise((resolve) => setTimeout(resolve, 0)),
};

/** Catches the stray errors of a Worker, given its global scope. */
export function watchStrayErrors(scope: EventTarget): StrayErrors {
  const markers = new Map<Promise<unknown>, () => void>();
  let tell: (error: unknown) => void = () => undefined;

  scope.addEventListener('unhandledrejection', (event) => {
    event.preventDefault();
    const { promise, reason } = event as PromiseRejectionEvent;
    const reached = markers.get(promise);
    if (!reached) return tell(reason);
    markers.delete(promise);
    reached();
  });
  scope.addEventListener('error', (event) => {
    event.preventDefault();
    tell((event as ErrorEvent).error);
  });

  return {
    listen: (listener) => {
      tell = listener;
    },
    // Browsers report lost rejections in order but at a time of their choosing, sometimes after
    // the next timer. So lose one on purpose: when it turns up, the earlier ones have too.
    caughtUp: () =>
      new Promise((resolve) => {
        markers.set(Promise.reject(new Error('Marker')), resolve);
      }),
  };
}
