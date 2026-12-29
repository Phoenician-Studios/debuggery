import type { Depth } from '../subjects/depth.ts';
import type { Category, Subject, SubjectPage } from './categories.ts';

export interface StartingPoint {
  /** The first page at that depth that isn't read yet, or the first one when they all are. */
  first: SubjectPage;
  pages: readonly SubjectPage[];
}

/** Where a subject starts at a depth, or undefined when it has nothing there. */
export function startingPoint(
  subject: Subject,
  depth: Depth,
  readIds: readonly string[],
): StartingPoint | undefined {
  const pages = subject.pages.filter((page) => page.depth === depth);
  const first = pages.find(({ id }) => !readIds.includes(id)) ?? pages[0];
  return first && { first, pages };
}

/** Moves the subjects that have nothing at a depth to the end of their category. */
export function sortForDepth(
  { subjects }: Pick<Category, 'subjects'>,
  depth: Depth | undefined,
): readonly Subject[] {
  if (!depth) return subjects;
  const isMissing = ({ pages }: Subject) => !pages.some((page) => page.depth === depth);
  return subjects.toSorted((a, b) => Number(isMissing(a)) - Number(isMissing(b)));
}
