/** Counts how often index.html loaded the page again because its main script was missing. */
export const pageTriesKey = 'debuggery.page-tries';

/** The main script is running, so the next time it's missing gets all of its tries. */
export function forgetPageTries(): void {
  try {
    sessionStorage.removeItem(pageTriesKey);
  } catch {
    // A browser that blocks storage never counted.
  }
}
