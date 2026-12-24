import { topics } from '../dsa/catalog.ts';
import { topicHref } from '../dsa/dsaRoute.ts';
import type { LanguageId } from '../dsa/languages.ts';
import type { TopicKind } from '../dsa/topic.ts';
import { lessons } from '../lessons/catalog.ts';
import type { LessonSpec } from '../lessons/lessonSpec.ts';
import { findTrack, type TrackId } from '../lessons/tracks.ts';
import { lessonHref } from '../practice/practiceRoute.ts';
import type { Depth } from './depth.ts';

export interface PageLink {
  name: string;
  /** What to say after the name, in smaller print. */
  detail?: string;
  href: string;
  depth: Depth;
}

export interface LinkGroup {
  /** Left out when the links need no introduction. */
  name?: string;
  links: readonly PageLink[];
}

/** The tracks that teach a language, with the one their data structures are shown in. */
const trackLanguages: Partial<Record<TrackId, LanguageId>> = {
  javascript: 'typescript',
  java: 'java',
  python: 'python',
};

export function languageOf(track: TrackId): LanguageId | undefined {
  return trackLanguages[track];
}

/** Lessons about an algorithm, in the JavaScript track until they have a page in every language. */
const algorithmLessons = ['recursion', 'sliding-windows'];

/** Every data structure and every algorithm. With a language, the links open in that one. */
export function topicGroups(language?: LanguageId): LinkGroup[] {
  const linksTo = (kind: TopicKind): PageLink[] =>
    topics
      .filter((topic) => topic.kind === kind)
      .map((topic) => ({
        name: topic.title,
        href: topicHref(topic, language),
        depth: topic.depth,
      }));
  const isInTypeScript = !language || language === 'typescript';
  return [
    { name: 'Data structures', links: linksTo('structure') },
    {
      name: 'Algorithms',
      links: [...linksTo('algorithm'), ...(isInTypeScript ? lessonLinks(algorithmLessons) : [])],
    },
  ];
}

function lessonLinks(ids: readonly string[]): PageLink[] {
  return lessons
    .filter(({ id }) => ids.includes(id))
    .map((lesson) => ({
      name: beforeColon(lesson.title),
      href: lessonHref(lesson.id),
      depth: depthOf(lesson),
    }));
}

function depthOf({ track, stage }: LessonSpec): Depth {
  return findTrack(track).stages.find(({ id }) => id === stage)?.depth ?? 'basics';
}

/** "Recursion: functions that call themselves" is too long for a link among twenty. */
const beforeColon = (title: string) => title.split(':')[0] ?? title;
