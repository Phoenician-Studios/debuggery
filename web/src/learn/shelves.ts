import type { TrackId } from '../lessons/tracks.ts';

/** How the Learn page groups its tracks. */
export const shelves: readonly { name: string; tracks: readonly TrackId[] }[] = [
  {
    name: 'Languages and frameworks',
    tracks: ['javascript', 'java', 'spring', 'react', 'angular'],
  },
  { name: 'Foundations', tracks: ['math'] },
  { name: 'Designing systems', tracks: ['system-design'] },
];
