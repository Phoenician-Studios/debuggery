export function throttle<Args extends unknown[]>(
  run: (...args: Args) => void,
  everyMs: number,
): (...args: Args) => void {
  let isPausing = false;
  let waiting: Args | undefined;

  function runNow(args: Args): void {
    isPausing = true;
    setTimeout(endPause, everyMs);
    run(...args);
  }

  function endPause(): void {
    isPausing = false;
    if (!waiting) return;
    const args = waiting;
    waiting = undefined;
    runNow(args);
  }

  return (...args) => {
    if (isPausing) waiting = args;
    else runNow(args);
  };
}
