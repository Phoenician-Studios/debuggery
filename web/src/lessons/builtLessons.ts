import type { TrackId } from './tracks.ts';

/**
 * The tracks whose lessons the build writes as pages of their own, at addresses that search engines
 * can read. See docs/adr/0037-lessons-have-pages-of-their-own.md.
 */
export const builtTracks: readonly TrackId[] = ['java'];

/**
 * Whether a lesson has a page of its own. It goes by the id because the menu and the links need the
 * answer before the list of lessons is there. builtLessons.test.ts checks that the two agree.
 */
export function hasOwnPage(lessonId: string): boolean {
  return lessonId.startsWith('java-');
}
