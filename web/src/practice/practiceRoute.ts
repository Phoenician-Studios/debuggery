import { routeAt } from '../addresses/route.ts';
import type { TrackId } from '../lessons/tracks.ts';

/** Problems, where you write code, and Learn, where you read about it. */
export type PracticeRoute =
  | { screen: 'problems' }
  | { screen: 'problem'; problemId: string }
  | { screen: 'blueprint'; blueprintId: string }
  | { screen: 'interview-practice' }
  | { screen: 'interview-plan' }
  /** The id names the page the question is from, as in "lesson/closures". */
  | { screen: 'question'; questionId: string; isInPlan?: true }
  | { screen: 'interview'; interviewId: string }
  | { screen: 'learn' }
  | { screen: 'track'; track: TrackId; stage?: string }
  | { screen: 'lesson'; lessonId: string };

export const problemsHref = '/#/problems';
export const learnHref = '/#/learn';
/** The section for Blueprints. */
export const labsHref = '/#/labs';

export function problemHref(problemId: string): string {
  return `${problemsHref}/${problemId}`;
}

/** The build writes a page for every lesson, at an address that search engines can read. */
export function lessonHref(lessonId: string): string {
  return `/lessons/${lessonId}`;
}

/** With a stage, the page opens at that part of the track. */
export function trackHref(track: TrackId, stage?: string): string {
  return ['/#/lessons/track', track, ...(stage ? [stage] : [])].join('/');
}

export function blueprintHref(blueprintId: string): string {
  return `/#/blueprints/${blueprintId}`;
}

/** Questions to answer out loud, and the system design interviews. */
export const interviewPracticeHref = '/#/interviews';

/** What to do each day until the interview. */
export const interviewPlanHref = `${interviewPracticeHref}/plan`;

/** A question that leads back to the plan. */
export function planQuestionHref(questionId: string): string {
  return `${interviewPlanHref}/${questionId}`;
}

export function questionHref(questionId: string): string {
  return `${interviewPracticeHref}/questions/${questionId}`;
}

export function interviewHref(interviewId: string): string {
  return `${interviewPracticeHref}/${interviewId}`;
}

/** Null when the address belongs to another part of the site. */
export function parsePracticeRoute(address: string): PracticeRoute | null {
  const route = routeAt(address);
  switch (route.screen) {
    case 'problems':
    case 'problem':
    case 'blueprint':
    case 'interview-practice':
    case 'interview-plan':
    case 'question':
    case 'interview':
    case 'learn':
    case 'track':
    case 'lesson':
      return route;
    default:
      return null;
  }
}
