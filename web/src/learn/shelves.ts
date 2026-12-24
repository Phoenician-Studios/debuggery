import { topics } from '../dsa/catalog.ts';
import { topicHref, topicsHref } from '../dsa/dsaRoute.ts';
import type { TopicSpec } from '../dsa/topic.ts';
import { lessonsIn } from '../lessons/catalog.ts';
import { conceptName } from '../concepts/concepts.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { lessonHref, trackHref } from '../practice/practiceRoute.ts';
import type { Depth } from './depth.ts';
import { byStage } from './stages.ts';

/** A lesson or another page, as the Learn page lists it. */
export interface SubjectPage {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  href: string;
  /** Where to go to start from it: its stage, or the page itself in a subject without stages. */
  startHref: string;
  depth: Depth;
  /** Other names it can be found by. */
  terms: readonly string[];
}

/** What a card on the Learn page says about a subject. */
export interface Subject {
  id: string;
  name: string;
  about: string;
  href: string;
  /** What its pages are called. */
  unit: 'lessons' | 'pages';
  pages: readonly SubjectPage[];
  /** The name of the subject to read first, when this one leans on it. */
  after?: string | undefined;
}

export interface Shelf {
  name: string;
  /** The color of its heading and of the stars on its cards. */
  color: string;
  subjects: readonly Subject[];
}

function trackSubject(id: TrackId): Subject {
  const { name, about, after, stages } = findTrack(id);
  return {
    id,
    name,
    about,
    after: after && findTrack(after).name,
    href: trackHref(id),
    unit: 'lessons',
    pages: byStage(lessonsIn(id), stages).flatMap(({ stage, lessons }) =>
      lessons.map((lesson) => ({
        ...lesson,
        href: lessonHref(lesson.id),
        startHref: trackHref(id, stage.id),
        depth: stage.depth,
        terms: [...lesson.terms, ...lesson.concepts.map(conceptName)],
      })),
    ),
  };
}

const topicPage = (topic: TopicSpec): SubjectPage => ({
  ...topic,
  href: topicHref(topic),
  startHref: topicHref(topic),
  terms: [...topic.terms, ...topic.builds.map(({ title }) => title)],
});

const bigO: Subject = {
  id: 'big-o',
  name: 'Big O',
  about: 'How to work out what code costs in time and memory, in TypeScript, Java or Python.',
  href: topicsHref('big-o'),
  unit: 'pages',
  pages: topics.filter(({ kind }) => kind === 'cost').map(topicPage),
};

const dataStructures: Subject = {
  id: 'dsa',
  name: 'Data structures and algorithms',
  about: 'How each one works and how to write it yourself, in TypeScript, Java or Python.',
  href: topicsHref('dsa'),
  unit: 'pages',
  pages: topics.filter(({ kind }) => kind !== 'cost').map(topicPage),
};

/** How the Learn page groups its subjects. */
export const shelves: readonly Shelf[] = [
  {
    name: 'Languages and frameworks',
    color: 'var(--signal)',
    subjects: (['javascript', 'java', 'spring', 'react', 'angular'] as const).map(trackSubject),
  },
  {
    name: 'Foundations',
    color: 'var(--accent)',
    subjects: [bigO, trackSubject('math'), dataStructures],
  },
  {
    name: 'Designing systems',
    color: 'var(--evidence)',
    subjects: (['databases', 'system-design'] as const).map(trackSubject),
  },
];
