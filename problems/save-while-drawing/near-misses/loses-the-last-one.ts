export function throttle<Args extends unknown[]>(
  run: (...args: Args) => void,
  everyMs: number,
): (...args: Args) => void {
  let isPausing = false;
  return (...args) => {
    if (isPausing) return;
    isPausing = true;
    setTimeout(() => (isPausing = false), everyMs);
    run(...args);
  };
}
