import { trackIdSchema, type TrackId } from '../lessons/tracks.ts';

/** The part of the site for writing code: problems, and the lessons that go with them. */
export type PracticeRoute =
  | { screen: 'problems' }
  | { screen: 'problem'; problemId: string }
  /** All of them, or one track's. */
  | { screen: 'lessons'; track?: TrackId }
  | { screen: 'lesson'; lessonId: string };

export const problemsHref = '#/problems';
export const lessonsHref = '#/lessons';

export function problemHref(problemId: string): string {
  return `${problemsHref}/${problemId}`;
}

export function lessonHref(lessonId: string): string {
  return `${lessonsHref}/${lessonId}`;
}

export function trackHref(track: TrackId): string {
  return `${lessonsHref}/track/${track}`;
}

const trackPath = /^#\/lessons\/track\/([a-z]+)\/?$/;
const practicePath = /^#\/(problems|lessons)(?:\/([a-z0-9-]+))?\/?$/;

/** Null when the address belongs to another part of the site. */
export function parsePracticeRoute(hash: string): PracticeRoute | null {
  const track = trackIdSchema.safeParse(trackPath.exec(hash)?.[1]);
  if (track.success) return { screen: 'lessons', track: track.data };
  const [, section, id] = practicePath.exec(hash) ?? [];
  if (section === 'problems')
    return id ? { screen: 'problem', problemId: id } : { screen: section };
  if (section === 'lessons') return id ? { screen: 'lesson', lessonId: id } : { screen: section };
  return null;
}
