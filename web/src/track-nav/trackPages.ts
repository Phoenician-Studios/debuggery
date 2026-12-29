import { lessonHref, topicHref, topicsHref, trackHref } from '../addresses/hrefs.ts';
import { topics } from '../catalog/topics.ts';
import type { LanguageId } from '../languages/languages.ts';
import type { TopicSubject } from '../subjects/topicSubjects.ts';
import { byStage } from '../catalog/stages.ts';
import { lessonsIn } from '../catalog/lessons.ts';
import type { TrackId } from '../subjects/trackIds.ts';
import { findTrack } from '../subjects/tracks.ts';

interface TrackPage {
  id: string;
  title: string;
  href: string;
}

/** Some of a Track's pages under one name, such as a Stage. */
interface PageGroup {
  id: string;
  title: string;
  pages: readonly TrackPage[];
}

/** Every page of a Track, in the order to read them. */
export interface TrackPages {
  name: string;
  href: string;
  /** What to call them, such as "lessons". */
  noun: string;
  groups: readonly PageGroup[];
}

export function lessonPages(trackId: TrackId): TrackPages {
  const { name, stages } = findTrack(trackId);
  return {
    name,
    href: trackHref(trackId),
    noun: 'lessons',
    groups: byStage(lessonsIn(trackId), stages).map(({ stage, lessons }) => ({
      id: stage.id,
      title: stage.name,
      pages: lessons.map(({ id, title }) => ({ id, title, href: lessonHref(id) })),
    })),
  };
}

export function topicPages(subject: TopicSubject, language: LanguageId): TrackPages {
  return {
    name: subject.title,
    href: topicsHref(subject.id, language),
    noun: 'pages',
    groups: subject.groups.map(({ kind, title }) => ({
      id: kind,
      title,
      pages: topics
        .filter((topic) => topic.kind === kind)
        .map((topic) => ({ id: topic.id, title: topic.title, href: topicHref(topic, language) })),
    })),
  };
}

export function pageCount({ groups }: TrackPages): number {
  return groups.reduce((sum, { pages }) => sum + pages.length, 0);
}
