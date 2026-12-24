import type { Clock } from './clock.ts';
import type { Pages, Site } from './pages.ts';

/** An open Today page asks for a new list this often. */
export const refreshAfterMs = 30_000;

/** Keeps a site's Today page up to date while it's on a screen. Returns a way to stop. */
export function keepFresh(pages: Pages, site: Site, clock: Clock): () => void {
  return clock.every(refreshAfterMs, async () => void (await pages.today(site)));
}
