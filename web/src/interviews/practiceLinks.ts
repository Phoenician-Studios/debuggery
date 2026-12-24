import type { BlueprintSummary } from '../blueprints/catalog.ts';
import { findLesson } from '../lessons/catalog.ts';
import { blueprintHref, lessonHref } from '../practice/practiceRoute.ts';
import type { PracticeLink } from './interview.ts';

/** A lesson that explains a point, by the name it has everywhere else. */
export const lesson = (id: string): PracticeLink => ({
  name: findLesson(id)?.title ?? id,
  href: lessonHref(id),
});

export const lab = ({ id, title }: BlueprintSummary): PracticeLink => ({
  name: `Lab: ${title}`,
  href: blueprintHref(id),
});
