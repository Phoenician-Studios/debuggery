import { hasOwnPage } from '../lessons/builtLessons.ts';
import { trackIdSchema, type TrackId } from '../lessons/tracks.ts';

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

const lessonsPath = '/#/lessons';

export function problemHref(problemId: string): string {
  return `${problemsHref}/${problemId}`;
}

export function lessonHref(lessonId: string): string {
  return hasOwnPage(lessonId) ? `/lessons/${lessonId}` : `${lessonsPath}/${lessonId}`;
}

/** With a stage, the page opens at that part of the track. */
export function trackHref(track: TrackId, stage?: string): string {
  return [lessonsPath, 'track', track, ...(stage ? [stage] : [])].join('/');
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

const interviewPracticePath = /^\/#\/interviews\/?$/;
const interviewPlanPath = /^\/#\/interviews\/plan(?:\/((?:lesson|topic)\/[a-z0-9-]+))?\/?$/;
const questionPath = /^\/#\/interviews\/questions\/((?:lesson|topic)\/[a-z0-9-]+)\/?$/;
const interviewPath = /^\/#\/interviews\/([a-z0-9-]+)\/?$/;
const blueprintPath = /^\/#\/blueprints\/([a-z0-9-]+)\/?$/;
const trackPath = /^\/#\/lessons\/track\/([a-z-]+)(?:\/([a-z0-9-]+))?\/?$/;
const learnPath = /^\/#\/(learn|lessons)\/?$/;
const problemPath = /^\/#\/problems(?:\/([a-z0-9-]+))?\/?$/;
const lessonPath = /^\/(?:#\/)?lessons\/([a-z0-9-]+)\/?$/;

/** Null when the address belongs to another part of the site. */
export function parsePracticeRoute(address: string): PracticeRoute | null {
  const [, trackId, stage] = trackPath.exec(address) ?? [];
  const track = trackIdSchema.safeParse(trackId);
  if (track.success) return { screen: 'track', track: track.data, ...(stage && { stage }) };
  // Lessons had a page of their own before Learn, and links to it are still around.
  if (learnPath.test(address)) return { screen: 'learn' };
  const blueprintId = blueprintPath.exec(address)?.[1];
  if (blueprintId) return { screen: 'blueprint', blueprintId };
  if (interviewPracticePath.test(address)) return { screen: 'interview-practice' };
  const inPlan = interviewPlanPath.exec(address);
  if (inPlan?.[1]) return { screen: 'question', questionId: inPlan[1], isInPlan: true };
  if (inPlan) return { screen: 'interview-plan' };
  const questionId = questionPath.exec(address)?.[1];
  if (questionId) return { screen: 'question', questionId };
  const interviewId = interviewPath.exec(address)?.[1];
  if (interviewId) return { screen: 'interview', interviewId };
  const lessonId = lessonPath.exec(address)?.[1];
  if (lessonId) return { screen: 'lesson', lessonId };
  const problem = problemPath.exec(address);
  if (!problem) return null;
  const [, problemId] = problem;
  return problemId ? { screen: 'problem', problemId } : { screen: 'problems' };
}
