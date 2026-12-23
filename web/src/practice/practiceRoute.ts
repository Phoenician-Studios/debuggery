import { trackIdSchema, type TrackId } from '../lessons/tracks.ts';

/** Problems, where you write code, and Learn, where you read about it. */
export type PracticeRoute =
  | { screen: 'problems' }
  | { screen: 'problem'; problemId: string }
  | { screen: 'blueprint'; blueprintId: string }
  | { screen: 'learn' }
  | { screen: 'track'; track: TrackId }
  | { screen: 'lesson'; lessonId: string };

export const problemsHref = '#/problems';
export const learnHref = '#/learn';

const lessonsPath = '#/lessons';

export function problemHref(problemId: string): string {
  return `${problemsHref}/${problemId}`;
}

export function lessonHref(lessonId: string): string {
  return `${lessonsPath}/${lessonId}`;
}

export function trackHref(track: TrackId): string {
  return `${lessonsPath}/track/${track}`;
}

export function blueprintHref(blueprintId: string): string {
  return `#/blueprints/${blueprintId}`;
}

const blueprintPath = /^#\/blueprints\/([a-z0-9-]+)\/?$/;
const trackPath = /^#\/lessons\/track\/([a-z-]+)\/?$/;
const learnPath = /^#\/(learn|lessons)\/?$/;
const practicePath = /^#\/(problems|lessons)(?:\/([a-z0-9-]+))?\/?$/;

/** Null when the address belongs to another part of the site. */
export function parsePracticeRoute(hash: string): PracticeRoute | null {
  const track = trackIdSchema.safeParse(trackPath.exec(hash)?.[1]);
  if (track.success) return { screen: 'track', track: track.data };
  // Lessons had a page of their own before Learn, and links to it are still around.
  if (learnPath.test(hash)) return { screen: 'learn' };
  const blueprintId = blueprintPath.exec(hash)?.[1];
  if (blueprintId) return { screen: 'blueprint', blueprintId };
  const [, section, id] = practicePath.exec(hash) ?? [];
  if (section === 'problems')
    return id ? { screen: 'problem', problemId: id } : { screen: section };
  if (section === 'lessons' && id) return { screen: 'lesson', lessonId: id };
  return null;
}
