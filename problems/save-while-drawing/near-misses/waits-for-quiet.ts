export function throttle<Args extends unknown[]>(
  run: (...args: Args) => void,
  everyMs: number,
): (...args: Args) => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let hasRun = false;
  return (...args) => {
    if (!hasRun) {
      hasRun = true;
      run(...args);
    } else {
      clearTimeout(timer);
      timer = setTimeout(() => run(...args), everyMs);
    }
  };
}
