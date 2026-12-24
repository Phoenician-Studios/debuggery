import { topics } from '../dsa/catalog.ts';
import { topicHref, topicsHref } from '../dsa/dsaRoute.ts';
import type { LanguageId } from '../dsa/languages.ts';
import type { TopicSpec } from '../dsa/topic.ts';
import { lessonsIn } from '../lessons/catalog.ts';
import { conceptName } from '../concepts/concepts.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { lessonHref, trackHref } from '../practice/practiceRoute.ts';
import type { Depth } from './depth.ts';
import { depthNames } from './depthNames.ts';
import { byStage } from './stages.ts';
import { languageOf, topicGroups, type LinkGroup } from './topicLinks.ts';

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

/** What the Learn page says about a subject. */
export interface Subject {
  id: string;
  name: string;
  about: string;
  href: string;
  /** What its pages are called. */
  unit: 'lessons' | 'pages';
  pages: readonly SubjectPage[];
  /** Its data structures and algorithms, when it's a language with lessons. */
  topicsIn?: LanguageId | undefined;
  /** The name of the subject to read first, when this one leans on it. */
  after?: string | undefined;
}

export interface Category {
  id: string;
  name: string;
  /** The color of its heading and of its stars. */
  color: string;
  /** The subject it's all about, when there's only one. */
  main?: Subject;
  /** The subjects to choose from, or to read along with the main one. */
  subjects: readonly Subject[];
  /** Links straight to parts of it. */
  groups: readonly LinkGroup[];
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
    topicsIn: languageOf(id),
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

const topicPage = (topic: TopicSpec, language?: LanguageId): SubjectPage => ({
  ...topic,
  href: topicHref(topic, language),
  startHref: topicHref(topic, language),
  terms: [...topic.terms, ...topic.builds.map(({ title }) => title)],
});

const bigO: Subject = {
  id: 'big-o',
  name: 'Big O',
  about: 'How to work out what code costs in time and memory.',
  href: topicsHref('big-o'),
  unit: 'pages',
  pages: topics.filter(({ kind }) => kind === 'cost').map((topic) => topicPage(topic)),
};

const structuresAndAlgorithms = topics.filter(({ kind }) => kind !== 'cost');

const dataStructures: Subject = {
  id: 'dsa',
  name: 'Data structures and algorithms',
  about: 'How each one works and how to write it yourself, in TypeScript, Java or Python.',
  href: topicsHref('dsa'),
  unit: 'pages',
  pages: structuresAndAlgorithms.map((topic) => topicPage(topic)),
};

/** Python has no lessons of its own yet, but every data structure and algorithm is there in it. */
const python: Subject = {
  id: 'python',
  name: 'Python',
  about: 'Data structures and algorithms in Python.',
  href: topicsHref('dsa', 'python'),
  unit: 'pages',
  pages: structuresAndAlgorithms.map((topic) => topicPage(topic, 'python')),
};

/** A track with a category to itself, with a link to each of its stages. */
function trackCategory(id: TrackId, color: string): Category {
  const main = trackSubject(id);
  const links = byStage(lessonsIn(id), findTrack(id).stages).map(({ stage }) => ({
    name: stage.name,
    detail: depthNames[stage.depth],
    href: trackHref(id, stage.id),
    depth: stage.depth,
  }));
  return { id, name: main.name, color, main, subjects: [], groups: [{ links }] };
}

/** How the Learn page is organized. */
export const categories: readonly Category[] = [
  {
    id: 'languages',
    name: 'Languages',
    color: 'var(--signal)',
    subjects: [trackSubject('javascript'), trackSubject('java'), python],
    groups: [],
  },
  {
    id: 'dsa',
    name: dataStructures.name,
    color: 'var(--accent)',
    main: dataStructures,
    subjects: [bigO],
    groups: topicGroups(),
  },
  {
    id: 'frameworks',
    name: 'Frameworks',
    color: 'var(--report)',
    subjects: (['react', 'angular', 'spring'] as const).map(trackSubject),
    groups: [],
  },
  trackCategory('databases', 'var(--evidence)'),
  trackCategory('system-design', 'var(--starlight)'),
  trackCategory('math', 'var(--good)'),
];

/** Every subject once, for the search. Python's pages are the same ones in another language. */
export const searchedSubjects: readonly Subject[] = categories
  .flatMap(({ main, subjects }) => [...(main ? [main] : []), ...subjects])
  .filter((subject) => subject !== python);
