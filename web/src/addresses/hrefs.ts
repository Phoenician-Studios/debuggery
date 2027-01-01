import { pageAt } from '../../../shared/sitePage.ts';
import type { LanguageId } from '../languages/languages.ts';
import { subjectOf, type SubjectId, type TopicKind } from '../subjects/topicSubjects.ts';
import type { TrackId } from '../subjects/trackIds.ts';
import { addressOf, movedTo, routeAt } from './route.ts';

export const homeHref = addressOf({ screen: 'home' });
/** Bug Hunt's map. */
export const universeHref = addressOf({ screen: 'map' });
/** Every bug in a list. Its filters come after a question mark. */
export const levelListHref = addressOf({ screen: 'list' });
export const incidentsHref = addressOf({ screen: 'incidents' });
export const reviewsHref = addressOf({ screen: 'reviews' });
/** The section for Blueprints. */
export const labsHref = addressOf({ screen: 'labs' });
export const learnHref = addressOf({ screen: 'learn' });
export const problemsHref = addressOf({ screen: 'problems' });
/** Questions to answer out loud, and the system design interviews. */
export const interviewPracticeHref = addressOf({ screen: 'interview-practice' });
/** What to do each day until the interview. */
export const interviewPlanHref = addressOf({ screen: 'interview-plan' });
/** What the player goes on with: what they had open last, or what comes next. */
export const continueHref = addressOf({ screen: 'continue' });
export const progressHref = addressOf({ screen: 'progress' });
/** The player's own page. It has no id in it, so nobody can open anybody else's. */
export const profileHref = addressOf({ screen: 'profile' });
export const settingsHref = addressOf({ screen: 'settings' });
export const privacyHref = addressOf({ screen: 'privacy' });
export const adminHref = addressOf({ screen: 'admin' });
/** Who has an account, and what each one did. */
export const adminAccountsHref = addressOf({ screen: 'admin-accounts' });
export const adminAccountHref = (accountId: string) =>
  addressOf({ screen: 'admin-account', accountId });
/** The messages visitors sent, for an admin to read. */
export const adminFeedbackHref = addressOf({ screen: 'admin-feedback' });

export function galaxyHref(galaxyId: string): string {
  return addressOf({ screen: 'map', galaxyId });
}

export function levelHref(levelId: string): string {
  return addressOf({ screen: 'level', levelId });
}

export function incidentHref(incidentId: string): string {
  return addressOf({ screen: 'incident', incidentId });
}

export function reviewHref(reviewId: string): string {
  return addressOf({ screen: 'review', reviewId });
}

export function blueprintHref(blueprintId: string): string {
  return addressOf({ screen: 'blueprint', blueprintId });
}

export function problemHref(problemId: string): string {
  return addressOf({ screen: 'problem', problemId });
}

export function lessonHref(lessonId: string, language?: LanguageId): string {
  return addressOf({ screen: 'lesson', lessonId, language });
}

/** With a stage, the page opens at that part of the track. */
export function trackHref(track: TrackId, stage?: string): string {
  return addressOf({ screen: 'track', track, stage });
}

export function pathHref(pathId: string): string {
  return addressOf({ screen: 'path', pathId });
}

export function topicsHref(subject: SubjectId, language?: LanguageId): string {
  return addressOf({ screen: 'topics', subject, language });
}

export function topicHref(topic: { id: string; kind: TopicKind }, language?: LanguageId): string {
  const subject = subjectOf(topic.kind).id;
  return addressOf({ screen: 'topic', subject, topicId: topic.id, language });
}

export function questionHref(questionId: string): string {
  return addressOf({ screen: 'question', questionId });
}

/** A question that leads back to the plan. */
export function planQuestionHref(questionId: string): string {
  return addressOf({ screen: 'question', questionId, isInPlan: true });
}

export function interviewHref(interviewId: string): string {
  return addressOf({ screen: 'interview', interviewId });
}

/** The feedback form's address, which carries the page someone is coming from. */
export function feedbackHref(fromAddress = ''): string {
  if (routeAt(fromAddress).screen === 'feedback') return fromAddress;
  return addressOf({ screen: 'feedback', page: pageAt(fromAddress) });
}

/** A page that a message or a crash came from, such as `/learn/java`, where it's found today. */
export function pageHref(page: string): string {
  return movedTo(`/#${page}`) ?? `/#${page}`;
}
