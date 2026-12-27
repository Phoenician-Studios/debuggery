import { vi } from 'vitest';

let widthInRem = 0;
const queries = new Set<EventTarget>();

/** Gives the window this width, as far as media queries can tell. Call it again to resize it. */
export function setWindowWidth(rem: number) {
  widthInRem = rem;
  vi.stubGlobal('matchMedia', (media: string) => {
    const from = /\(min-width: ([\d.]+)rem\)/.exec(media)?.[1];
    const query = Object.defineProperty(new EventTarget(), 'matches', {
      get: () =>
        from === undefined ? media.includes('prefers-reduced-motion') : widthInRem >= Number(from),
    });
    queries.add(query);
    return query;
  });
  for (const query of queries) query.dispatchEvent(new Event('change'));
}
