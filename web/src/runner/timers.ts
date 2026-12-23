type Callback = (...values: unknown[]) => unknown;
type TimerId = ReturnType<typeof setTimeout>;

/**
 * The timer functions a project sees. They work like the real ones, but keep count, so a run
 * can wait for timers the code started and didn't await.
 */
export function createTimers() {
  const pending = new Set<TimerId>();
  let onChange: () => void = () => undefined;

  function forget(id: TimerId | undefined) {
    if (id !== undefined && pending.delete(id)) onChange();
  }

  function clear(id?: TimerId) {
    clearTimeout(id);
    forget(id);
  }

  const globals = {
    setTimeout: (callback: Callback, ms?: number, ...values: unknown[]) => {
      const id = setTimeout(() => {
        try {
          callback(...values);
        } finally {
          forget(id);
        }
      }, ms);
      pending.add(id);
      return id;
    },
    setInterval: (callback: Callback, ms?: number, ...values: unknown[]) => {
      const id = setInterval(() => void callback(...values), ms);
      pending.add(id);
      return id;
    },
    // Browsers and Node both let either function clear either kind of timer.
    clearTimeout: clear,
    clearInterval: clear,
  };

  /** Resolves once no timers are left, including any that a finished timer went on to start. */
  async function allDone(caughtUp: () => Promise<void>): Promise<void> {
    for (;;) {
      // Code resumed by a timer runs before this resolves, and may start another timer.
      await caughtUp();
      if (pending.size === 0) return;
      await new Promise<void>((resolve) => {
        onChange = resolve;
      });
    }
  }

  return { globals, allDone };
}
