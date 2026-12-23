export function throttle<Args extends unknown[]>(
  run: (...args: Args) => void,
  everyMs: number,
): (...args: Args) => void {
  let isPausing = false;
  let waiting: Args | undefined;
  return (...args) => {
    if (isPausing) {
      waiting = args;
      return;
    }
    isPausing = true;
    run(...args);
    setTimeout(() => {
      isPausing = false;
      if (waiting) run(...waiting);
      waiting = undefined;
    }, everyMs);
  };
}
