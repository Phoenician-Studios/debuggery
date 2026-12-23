export function throttle<Args extends unknown[]>(
  run: (...args: Args) => void,
  everyMs: number,
): (...args: Args) => void {
  throw new Error('Not written yet');
}
