/** The part of the site for writing code: problems, and the lessons that go with them. */
export type PracticeRoute =
  | { screen: 'problems' }
  | { screen: 'problem'; problemId: string }
  | { screen: 'lessons' }
  | { screen: 'lesson'; lessonId: string };

export const problemsHref = '#/problems';
export const lessonsHref = '#/lessons';

export function problemHref(problemId: string): string {
  return `${problemsHref}/${problemId}`;
}

export function lessonHref(lessonId: string): string {
  return `${lessonsHref}/${lessonId}`;
}

const practicePath = /^#\/(problems|lessons)(?:\/([a-z0-9-]+))?\/?$/;

/** Null when the address belongs to another part of the site. */
export function parsePracticeRoute(hash: string): PracticeRoute | null {
  const [, section, id] = practicePath.exec(hash) ?? [];
  if (section === 'problems')
    return id ? { screen: 'problem', problemId: id } : { screen: section };
  if (section === 'lessons') return id ? { screen: 'lesson', lessonId: id } : { screen: section };
  return null;
}
