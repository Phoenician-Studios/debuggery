const stateKey = 'scrollY';

let isFirstPage = true;

/**
 * Notes in the browser's history how far down a page was when the reader left the app, for when they
 * come back with the Back button. The browser would do this itself, but it tries before the app has
 * drawn the page.
 */
export function keepPosition(): void {
  window.addEventListener('pagehide', () => {
    const state = { ...window.history.state, [stateKey]: window.scrollY };
    window.history.replaceState(state, '');
  });
  window.addEventListener('hashchange', () => (isFirstPage = false));
}

/** How far down this page was, if the reader has just come back to it. */
export function keptPosition(): number | null {
  if (!isFirstPage || !cameBack()) return null;
  const state: unknown = window.history.state;
  if (typeof state !== 'object' || state === null || !(stateKey in state)) return null;
  const position = state[stateKey];
  return typeof position === 'number' ? position : null;
}

function cameBack(): boolean {
  const [visit] = performance.getEntriesByType('navigation');
  return visit !== undefined && 'type' in visit && visit.type === 'back_forward';
}
