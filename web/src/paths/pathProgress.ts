import { readingTime } from '../catalog/stages.ts';
import type { Finished } from '../study-pages/finished.ts';
import { findPage, type StudyPage } from '../study-pages/studyPages.ts';
import type { Path } from './paths.ts';

export interface PathProgress {
  /** Every page of the Path, in order. */
  pages: readonly StudyPage[];
  doneCount: number;
  /** The pages that aren't done. */
  left: readonly StudyPage[];
  /** The first of those, or undefined when everything is done. */
  next: StudyPage | undefined;
}

/** How far somebody is on a Path. A page counts wherever they came from when they finished it. */
export function progressOn({ name, pages: ids }: Path, isDone: Finished['isDone']): PathProgress {
  const pages = ids.map((id) => {
    const page = findPage(id);
    if (!page) throw new Error(`The Path “${name}” lists ${id}, which doesn’t exist`);
    return page;
  });
  const left = pages.filter((page) => !isDone(page));
  return { pages, doneCount: pages.length - left.length, left, next: left[0] };
}

/** The time a Path takes until something is done, and then how much of it is left. */
export function howFar({ pages, doneCount, left }: PathProgress): string {
  if (doneCount === 0) return `${pages.length} pages · ${readingTime(pages)}`;
  const done = `${doneCount} of ${pages.length} done`;
  return left.length === 0 ? done : `${done} · ${readingTime(left)} left`;
}
