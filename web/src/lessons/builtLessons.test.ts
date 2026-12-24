import { expect, it } from 'vitest';
import { builtTracks, hasOwnPage } from './builtLessons.ts';
import { lessons } from './catalog.ts';

it('goes by ids that match the tracks', () => {
  const byTrack = lessons.filter(({ track }) => builtTracks.includes(track));
  expect(byTrack).not.toHaveLength(0);
  expect(lessons.filter(({ id }) => hasOwnPage(id))).toEqual(byTrack);
});
