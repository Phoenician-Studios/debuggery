import { topics } from '../dsa/catalog.ts';
import { topicsHref } from '../dsa/dsaRoute.ts';
import { lessonsIn } from '../lessons/catalog.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { trackHref } from '../practice/practiceRoute.ts';

/** What a card on the Learn page says about a subject. */
export interface Subject {
  id: string;
  name: string;
  about: string;
  href: string;
  /** What its pages are called. */
  unit: 'lessons' | 'pages';
  pages: readonly { id: string; minutes: number }[];
}

const trackSubject = (id: TrackId): Subject => ({
  id,
  name: findTrack(id).name,
  about: findTrack(id).about,
  href: trackHref(id),
  unit: 'lessons',
  pages: lessonsIn(id),
});

const bigO: Subject = {
  id: 'big-o',
  name: 'Big O',
  about: 'How to work out what code costs in time and memory, in TypeScript, Java or Python.',
  href: topicsHref('big-o'),
  unit: 'pages',
  pages: topics.filter(({ kind }) => kind === 'cost'),
};

const dataStructures: Subject = {
  id: 'dsa',
  name: 'Data structures and algorithms',
  about: 'How each one works and how to write it yourself, in TypeScript, Java or Python.',
  href: topicsHref('dsa'),
  unit: 'pages',
  pages: topics.filter(({ kind }) => kind !== 'cost'),
};

/** How the Learn page groups its subjects. */
export const shelves: readonly { name: string; subjects: readonly Subject[] }[] = [
  {
    name: 'Languages and frameworks',
    subjects: (['javascript', 'java', 'spring', 'react', 'angular'] as const).map(trackSubject),
  },
  { name: 'Foundations', subjects: [bigO, trackSubject('math'), dataStructures] },
  {
    name: 'Designing systems',
    subjects: (['databases', 'system-design'] as const).map(trackSubject),
  },
];
