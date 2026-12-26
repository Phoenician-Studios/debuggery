import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { incidentHref, levelHref, reviewHref } from '../bug-hunt/useHashRoute.ts';
import type { Difficulty } from '../difficulty/difficulty.ts';
import { topics } from '../dsa/catalog.ts';
import { topicHref } from '../dsa/dsaRoute.ts';
import { incidents } from '../incidents/catalog.ts';
import { questions } from '../interview-practice/catalog.ts';
import { questionId } from '../interview-practice/question.ts';
import { interviews } from '../interviews/catalog.ts';
import { lessons } from '../lessons/catalog.ts';
import {
  blueprintHref,
  interviewHref,
  lessonHref,
  problemHref,
} from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';
import type { PlanItem } from './planDays.ts';

const kinds = {
  lesson: { action: 'Read', activity: 'read' },
  topic: { action: 'Read', activity: 'read' },
  level: { action: 'Find the bug', activity: 'practice' },
  incident: { action: 'Investigate', activity: 'practice' },
  review: { action: 'Review', activity: 'practice' },
  problem: { action: 'Code', activity: 'practice' },
  lab: { action: 'Design', activity: 'practice' },
  interview: { action: 'Design out loud', activity: 'practice' },
} as const;

export type PageKind = keyof typeof kinds;

/** Each kind of page has its own ids, so both count, as in "lesson:closures". */
export type ItemId = `${PageKind}:${string}`;

/** A page of the site, as a plan shows it. */
export interface PlanPage extends PlanItem {
  id: ItemId;
  /** What somebody does there, in a word or two. */
  action: string;
  title: string;
  href: string;
}

/** Problems don't say how long they take. This is about what an interview gives them. */
const minutesToSolve: Readonly<Record<Difficulty, number>> = { easy: 15, medium: 25, hard: 40 };

/** A whole System design interview. */
export const interviewMinutes = 45;

const questionIds: ReadonlySet<string> = new Set(questions.map(questionId));

interface Page {
  id: string;
  title: string;
  minutes: number;
}

function pagesOf<Each extends Page>(
  kind: PageKind,
  pages: readonly Each[],
  hrefOf: (page: Each) => string,
): PlanPage[] {
  return pages.map((page) => {
    const question = `${kind}/${page.id}`;
    return {
      ...kinds[kind],
      id: `${kind}:${page.id}`,
      title: page.title,
      minutes: page.minutes,
      href: hrefOf(page),
      ...(questionIds.has(question) && { questionId: question }),
    };
  });
}

const timedProblems = problems.map((problem) => ({
  ...problem,
  minutes: minutesToSolve[problem.difficulty],
}));
const timedInterviews = interviews.map((each) => ({ ...each, minutes: interviewMinutes }));

const pages: ReadonlyMap<string, PlanPage> = new Map(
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

export function findPage(id: ItemId): PlanPage | undefined {
  return pages.get(id);
}
