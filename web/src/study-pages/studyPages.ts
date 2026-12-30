import { blueprints } from '../catalog/blueprints.ts';
import { levels } from '../catalog/levels.ts';
import {
  blueprintHref,
  incidentHref,
  interviewHref,
  lessonHref,
  levelHref,
  problemHref,
  reviewHref,
  topicHref,
} from '../addresses/hrefs.ts';
import type { Difficulty } from '../difficulty/difficulty.ts';
import { topics } from '../catalog/topics.ts';
import type { ItemId, PageKind } from '../catalog/itemId.ts';
import { incidents } from '../catalog/incidents.ts';
import { interviews } from '../catalog/interviews.ts';
import { lessons } from '../catalog/lessons.ts';
import { problems } from '../catalog/problems.ts';
import { reviews } from '../catalog/reviews.ts';

const kinds = {
  lesson: { action: 'Read', activity: 'read' },
  topic: { action: 'Read', activity: 'read' },
  level: { action: 'Find the bug', activity: 'practice' },
  incident: { action: 'Investigate', activity: 'practice' },
  review: { action: 'Review', activity: 'practice' },
  problem: { action: 'Code', activity: 'practice' },
  lab: { action: 'Design', activity: 'practice' },
  interview: { action: 'Design out loud', activity: 'practice' },
} as const satisfies Record<PageKind, Pick<StudyPage, 'action' | 'activity'>>;

/** A page of the site, as a list of what to do next shows it. */
export interface StudyPage {
  id: ItemId;
  activity: 'read' | 'practice';
  /** What somebody does there, in a word or two. */
  action: string;
  title: string;
  minutes: number;
  href: string;
}

/** Problems don't say how long they take. This is about what an interview gives them. */
const minutesToSolve: Readonly<Record<Difficulty, number>> = { easy: 15, medium: 25, hard: 40 };

/** A whole System design interview. */
export const interviewMinutes = 45;

interface Page {
  id: string;
  title: string;
  minutes: number;
}

function pagesOf<Each extends Page>(
  kind: PageKind,
  pages: readonly Each[],
  hrefOf: (page: Each) => string,
): StudyPage[] {
  return pages.map((page) => ({
    ...kinds[kind],
    id: `${kind}:${page.id}`,
    title: page.title,
    minutes: page.minutes,
    href: hrefOf(page),
  }));
}

const timedProblems = problems.map((problem) => ({
  ...problem,
  minutes: minutesToSolve[problem.difficulty],
}));
const timedInterviews = interviews.map((each) => ({ ...each, minutes: interviewMinutes }));

const pages: ReadonlyMap<string, StudyPage> = new Map(
  [
    ...pagesOf('lesson', lessons, ({ id }) => lessonHref(id)),
    ...pagesOf('topic', topics, (topic) => topicHref(topic)),
    ...pagesOf('level', levels, ({ id }) => levelHref(id)),
    ...pagesOf('incident', incidents, ({ id }) => incidentHref(id)),
    ...pagesOf('review', reviews, ({ id }) => reviewHref(id)),
    ...pagesOf('problem', timedProblems, ({ id }) => problemHref(id)),
    ...pagesOf('lab', blueprints, ({ id }) => blueprintHref(id)),
    ...pagesOf('interview', timedInterviews, ({ id }) => interviewHref(id)),
  ].map((page) => [page.id, page]),
);

export function findPage(id: ItemId): StudyPage | undefined {
  return pages.get(id);
}
