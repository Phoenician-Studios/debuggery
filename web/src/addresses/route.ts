import { sitePageSchema } from '../../../shared/sitePage.ts';
import { levelIdOf, publicNameOf } from './publicNames.ts';
import { languageIdSchema, type LanguageId } from '../languages/languages.ts';
import type { SubjectId } from '../subjects/topicSubjects.ts';
import { trackIdSchema, type TrackId } from '../subjects/trackIds.ts';

/** What an address leads to, with the ids that say which one. */
export type Route =
  | { screen: 'home' }
  | { screen: 'map'; galaxyId?: string }
  /** The list of bugs. Its filters are its own business. */
  | { screen: 'list' }
  | { screen: 'level'; levelId: string }
  | { screen: 'admin' }
  | { screen: 'admin-accounts' }
  /** The id is the player's, which is negative for a Google account. */
  | { screen: 'admin-account'; accountId: string }
  /** The messages visitors sent. The form they wrote them in is `feedback`. */
  | { screen: 'admin-feedback' }
  | { screen: 'incidents' }
  | { screen: 'incident'; incidentId: string }
  | { screen: 'reviews' }
  | { screen: 'review'; reviewId: string }
  | { screen: 'labs' }
  | { screen: 'blueprint'; blueprintId: string }
  | { screen: 'problems' }
  | { screen: 'problem'; problemId: string }
  | { screen: 'interview-practice' }
  | { screen: 'interview-plan' }
  /** The id names the page the question is from, as in "lesson/closures". */
  | { screen: 'question'; questionId: string; isInPlan?: true }
  | { screen: 'interview'; interviewId: string }
  | { screen: 'learn' }
  | { screen: 'track'; track: TrackId; stage?: string | undefined }
  | { screen: 'path'; pathId: string }
  /** The language is for a lesson that has its examples in every one. */
  | { screen: 'lesson'; lessonId: string; language?: LanguageId | undefined }
  /** Without a language, topics open in the one the reader used last. */
  | { screen: 'topics'; subject: SubjectId; language?: LanguageId | undefined }
  | { screen: 'topic'; subject: SubjectId; topicId: string; language?: LanguageId | undefined }
  /** What the player goes on with. */
  | { screen: 'continue' }
  | { screen: 'progress' }
  | { screen: 'profile' }
  | { screen: 'settings' }
  | { screen: 'privacy' }
  /** The page is the one the visitor came from. */
  | { screen: 'feedback'; page: string | null }
  | { screen: 'lost' };

/** A route that leads somewhere, so there's an address to link to. */
export type PageRoute = Exclude<Route, { screen: 'lost' }>;

const lost: Route = { screen: 'lost' };
const feedbackAddress = '/#/feedback';

/** Every address the site has or had, with a star where an id goes. The first that fits counts. */
const addresses: readonly [shape: string, route: (...ids: string[]) => Route][] = [
  ['/', () => ({ screen: 'home' })],
  ['/#/', () => ({ screen: 'home' })],
  ['/#/bug-hunt', () => ({ screen: 'map' })],
  ['/#/bug-hunt/*', (name) => ({ screen: 'level', levelId: levelIdOf(name) })],
  ['/#/galaxy/*', (galaxyId) => ({ screen: 'map', galaxyId })],
  ['/#/bugs', () => ({ screen: 'list' })],
  ['/#/admin', () => ({ screen: 'admin' })],
  ['/#/admin/accounts', () => ({ screen: 'admin-accounts' })],
  ['/#/admin/accounts/*', (accountId) => ({ screen: 'admin-account', accountId })],
  ['/#/admin/feedback', () => ({ screen: 'admin-feedback' })],
  ['/#/incidents', () => ({ screen: 'incidents' })],
  ['/incidents/*', (incidentId) => ({ screen: 'incident', incidentId })],
  ['/#/reviews', () => ({ screen: 'reviews' })],
  ['/reviews/*', (reviewId) => ({ screen: 'review', reviewId })],
  ['/#/labs', () => ({ screen: 'labs' })],
  ['/labs/*', (blueprintId) => ({ screen: 'blueprint', blueprintId })],
  ['/#/problems', () => ({ screen: 'problems' })],
  ['/problems/*', (problemId) => ({ screen: 'problem', problemId })],
  ['/#/interviews', () => ({ screen: 'interview-practice' })],
  ['/#/interviews/plan', () => ({ screen: 'interview-plan' })],
  ['/#/interviews/plan/*/*', (kind, id) => questionRoute(kind, id, { isInPlan: true })],
  ['/#/interviews/questions/*/*', (kind, id) => questionRoute(kind, id)],
  ['/#/interviews/*', (interviewId) => ({ screen: 'interview', interviewId })],
  ['/#/learn', () => ({ screen: 'learn' })],
  ['/#/lessons/track/*', (track) => trackRoute(track)],
  ['/#/lessons/track/*/*', (track, stage) => trackRoute(track, stage)],
  ['/lessons/*', (lessonId) => ({ screen: 'lesson', lessonId })],
  ['/lessons/*#*', (lessonId, language) => lessonRoute(lessonId, language)],
  ['/paths/*', (pathId) => ({ screen: 'path', pathId })],
  ['/#/dsa', () => ({ screen: 'topics', subject: 'dsa' })],
  ['/#/dsa/*', (language) => topicsRoute('dsa', language)],
  ['/dsa/*', (id) => topicRoute('dsa', id)],
  ['/dsa/*#*', (id, language) => topicRoute('dsa', id, language)],
  ['/#/big-o', () => ({ screen: 'topics', subject: 'big-o' })],
  ['/#/big-o/*', (language) => topicsRoute('big-o', language)],
  ['/big-o/*', (id) => topicRoute('big-o', id)],
  ['/big-o/*#*', (id, language) => topicRoute('big-o', id, language)],
  ['/#/continue', () => ({ screen: 'continue' })],
  ['/#/progress', () => ({ screen: 'progress' })],
  ['/#/profile', () => ({ screen: 'profile' })],
  ['/#/settings', () => ({ screen: 'settings' })],
  ['/#/privacy', () => ({ screen: 'privacy' })],
  [feedbackAddress, () => ({ screen: 'feedback', page: null })],

  // Never linked to. Someone can cut the address of a Path short, and it's what feedback about one
  // makes of its address.
  ['/#/paths', () => ({ screen: 'learn' })],
  ['/#/paths/*', (pathId) => ({ screen: 'path', pathId })],

  // Pages that have moved. Links to where they were are still around.
  ['/#/lessons', () => ({ screen: 'learn' })],
  ['/#/account', () => ({ screen: 'profile' })],
  ['/#/lessons/*', (lessonId) => ({ screen: 'lesson', lessonId })],
  ['/#/incidents/*', (incidentId) => ({ screen: 'incident', incidentId })],
  ['/#/reviews/*', (reviewId) => ({ screen: 'review', reviewId })],
  ['/#/blueprints/*', (blueprintId) => ({ screen: 'blueprint', blueprintId })],
  // Never linked to, but it's what feedback about a lab makes of its address.
  ['/#/labs/*', (blueprintId) => ({ screen: 'blueprint', blueprintId })],
  ['/#/problems/*', (problemId) => ({ screen: 'problem', problemId })],
  ['/#/dsa/*/*', (id, language) => topicRoute('dsa', id, language)],
  ['/#/big-o/*/*', (id, language) => topicRoute('big-o', id, language)],
];

function questionRoute(kind: string, id: string, plan?: { isInPlan: true }): Route {
  if (kind !== 'lesson' && kind !== 'topic') return lost;
  return { screen: 'question', questionId: `${kind}/${id}`, ...plan };
}

function trackRoute(trackId: string, stage?: string): Route {
  const { data: track } = trackIdSchema.safeParse(trackId);
  return track ? { screen: 'track', track, stage } : lost;
}

function lessonRoute(lessonId: string, languageId: string): Route {
  const { data: language } = languageIdSchema.safeParse(languageId);
  return { screen: 'lesson', lessonId, language };
}

/** The list in a language. Its place in the address is where a topic used to be. */
function topicsRoute(subject: SubjectId, languageOrTopicId: string): Route {
  const { data: language } = languageIdSchema.safeParse(languageOrTopicId);
  return language
    ? { screen: 'topics', subject, language }
    : topicRoute(subject, languageOrTopicId);
}

function topicRoute(subject: SubjectId, id: string, languageId?: string): Route {
  const { data: language } = languageIdSchema.safeParse(languageId);
  return { screen: 'topic', subject, topicId: id, language };
}

const validId = /^[a-z0-9-]+$/;
/** In brackets, so that splitting keeps them, and `/dsa/queue/java` isn't `/dsa/queue#java`. */
const separators = /([/#])/;

/** The ids where a shape has its stars, or null when the address doesn't fit it. */
function idsIn(address: string, shape: string): string[] | null {
  const steps = address.split(separators);
  const shapeSteps = shape.split(separators);
  if (steps.length !== shapeSteps.length) return null;
  const fits = steps.every((step, at) =>
    shapeSteps[at] === '*' ? validId.test(step) : shapeSteps[at] === step,
  );
  return fits ? steps.filter((_, at) => shapeSteps[at] === '*') : null;
}

/** Where an address leads, whatever's in it. It has the form that `currentAddress` gives. */
export function routeAt(address: string): Route {
  // Only the list of bugs has a question mark in its address, for its filters.
  const path = address.startsWith('/#/bugs?') ? '/#/bugs' : address;
  if (path.startsWith(`${feedbackAddress}/`)) {
    const { data: page } = sitePageSchema.safeParse(path.slice(feedbackAddress.length));
    return { screen: 'feedback', page: page ?? null };
  }
  for (const [shape, route] of addresses) {
    const ids = idsIn(path, shape);
    if (ids) return route(...ids);
  }
  return lost;
}

/** The address we link to, for a page that may have had others. */
export function addressOf(route: PageRoute): string {
  switch (route.screen) {
    case 'home':
      return '/#/';
    case 'map':
      return route.galaxyId ? `/#/galaxy/${route.galaxyId}` : '/#/bug-hunt';
    case 'list':
      return '/#/bugs';
    case 'level':
      return `/#/bug-hunt/${publicNameOf(route.levelId)}`;
    case 'incident':
      return `/incidents/${route.incidentId}`;
    case 'review':
      return `/reviews/${route.reviewId}`;
    case 'blueprint':
      return `/labs/${route.blueprintId}`;
    case 'problem':
      return `/problems/${route.problemId}`;
    case 'interview-practice':
      return '/#/interviews';
    case 'interview-plan':
      return '/#/interviews/plan';
    case 'question':
      return `/#/interviews/${route.isInPlan ? 'plan' : 'questions'}/${route.questionId}`;
    case 'interview':
      return `/#/interviews/${route.interviewId}`;
    case 'track':
      return joined('/#/lessons/track', route.track, route.stage);
    case 'path':
      return `/paths/${route.pathId}`;
    case 'lesson':
      return inLanguage(`/lessons/${route.lessonId}`, route.language);
    case 'topics':
      return joined('/#', route.subject, route.language);
    case 'topic':
      return inLanguage(`/${route.subject}/${route.topicId}`, route.language);
    case 'feedback':
      return `${feedbackAddress}${route.page ?? ''}`;
    case 'admin-accounts':
      return '/#/admin/accounts';
    case 'admin-account':
      return `/#/admin/accounts/${route.accountId}`;
    case 'admin-feedback':
      return '/#/admin/feedback';
    case 'admin':
    case 'incidents':
    case 'reviews':
    case 'labs':
    case 'problems':
    case 'learn':
    case 'continue':
    case 'progress':
    case 'profile':
    case 'settings':
    case 'privacy':
      return `/#/${route.screen}`;
  }
}

/**
 * Where a page behind the `#` is now, if the build writes it these days or it's a Level at its id
 * instead of its public name. Null when it's still there.
 */
export function movedTo(address: string): string | null {
  const route = routeAt(address);
  if (route.screen === 'lost' || !isBehindHash(address)) return null;
  const now = addressOf(route);
  const hasMoved = route.screen === 'level' ? now !== address : !isBehindHash(now);
  return hasMoved ? now : null;
}

/** Whether the app opens an address by itself, without loading a page. */
export const isBehindHash = (address: string) => address.startsWith('/#');

function inLanguage(page: string, language: LanguageId | undefined): string {
  return language ? `${page}#${language}` : page;
}

function joined(...steps: (string | undefined)[]): string {
  return steps.filter((step) => step !== undefined).join('/');
}
