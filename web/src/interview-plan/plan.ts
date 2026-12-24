import type { SelfMarks } from '../interview-practice/selfMarks.ts';
import type { JobId, PlanChoice, StackId } from './choice.ts';
import { isAnswered, type Finished } from './finished.ts';
import { minutesPerQuestion, planDays, type StudyDay } from './planDays.ts';
import { findPage, type PlanPage } from './planItems.ts';
import { prioritiesFor } from './priorities.ts';

export interface Plan {
  studyDays: readonly StudyDay<PlanPage>[];
  /** A plan longer than a day ends with one that only repeats. */
  hasReviewDay: boolean;
  /** The site has nothing more for this job, so the plan is shorter than asked for. */
  isShort: boolean;
}

export function planFor({ job, stack, days, minutesPerDay }: PlanChoice): Plan {
  const hasReviewDay = days > 1;
  const time = { days: hasReviewDay ? days - 1 : days, minutesPerDay };
  const studyDays = planDays(pagesFor(job, stack), time);
  return { studyDays, hasReviewDay, isShort: studyDays.length < time.days };
}

export function pagesFor(job: JobId, stack: StackId): PlanPage[] {
  return prioritiesFor(job, stack).map((id) => {
    const page = findPage(id);
    if (!page) throw new Error(`The interview plan lists ${id}, which doesn't exist`);
    return page;
  });
}

/**
 * The first day with something left to do or to answer, counted from 0. After the last study day
 * it's the day that repeats. Nothing depends on the date, so a missed day just waits.
 */
export function currentDay({ studyDays }: Plan, { isDone, marks }: Finished): number {
  const next = studyDays.findIndex((day) =>
    day.some(({ item, isFinished }) => isFinished && (!isDone(item) || isOpen(item, marks))),
  );
  return next === -1 ? studyDays.length : next;
}

function isOpen({ questionId }: PlanPage, marks: SelfMarks): boolean {
  return questionId !== undefined && !isAnswered(marks, questionId);
}

/** More than an hour of questions is too much for the day before an interview. */
const mostToRepeat = 20;

/**
 * For the last day: the questions marked to see again, then the ones not answered yet, then the ones
 * that went well. What was answered longest ago comes first, so an answer sends its question to the
 * end.
 */
export function questionsToRepeat(
  { studyDays }: Plan,
  marks: SelfMarks,
  minutes: number,
): PlanPage[] {
  const pages = studyDays.flat().map(({ item }) => item);
  const marked = (ids: readonly string[]) =>
    ids.flatMap((id) => pages.find(({ questionId }) => questionId === id) ?? []);
  const open = pages.filter((page) => isOpen(page, marks));
  const count = Math.min(mostToRepeat, Math.floor(minutes / minutesPerQuestion));
  return [...marked(marks.again), ...open, ...marked(marks.had)].slice(0, count);
}

const mostToSolve = 3;

/** For the time left on the last day: the first practice of the plan that isn't done. */
export function practiceLeft({ studyDays }: Plan, { isDone }: Finished): PlanPage[] {
  const practice = studyDays
    .flat()
    .filter(({ item, isFinished }) => item.activity === 'practice' && isFinished)
    .map(({ item }) => item);
  return practice.filter((item) => !isDone(item)).slice(0, mostToSolve);
}

/** What somebody has to look for elsewhere, or do differently. */
export function gapsFor(job: JobId, stack: StackId): string[] {
  const gaps: string[] = [];
  if (job === 'frontend') {
    gaps.push(
      'We have nothing yet on HTML, CSS, accessibility or how a browser draws a page. Interviewers ask about all of them, so prepare those somewhere else.',
    );
  }
  if (stack === 'python')
    gaps.push('We have no bugs in Python yet. The ones here are in other languages.');
  if (stack === 'java' || stack === 'python') {
    const language = stack === 'java' ? 'Java' : 'Python';
    gaps.push(
      `The editor for the problems runs TypeScript. You can also solve them in ${language} and compare how you did it.`,
    );
  }
  return gaps;
}
