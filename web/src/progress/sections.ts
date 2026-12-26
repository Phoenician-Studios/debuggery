import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import {
  blueprintHref,
  incidentHref,
  incidentsHref,
  labsHref,
  learnHref,
  lessonHref,
  levelHref,
  problemHref,
  problemsHref,
  reviewHref,
  reviewsHref,
  universeHref,
} from '../addresses/hrefs.ts';
import type { Difficulty } from '../difficulty/difficulty.ts';
import { incidents } from '../incidents/catalog.ts';
import { lessons } from '../lessons/catalog.ts';
import type { IconId } from '../menu/SectionIcon.tsx';
import type { ItemKind } from '../player-progress/playerProgress.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';

export interface Item {
  id: string;
  title: string;
  difficulty?: Difficulty;
}

export type HrefOf = (id: string) => string;

/** One kind of thing to do: where its list is, what's in it and where each one opens. */
export interface Section {
  title: string;
  href: string;
  /** What a finished one is called, as in "2 of 9 solved". */
  done: 'solved' | 'reviewed' | 'read';
  /** What the things in it are called on screen, as in "43 bugs". */
  plural: string;
  icon: IconId;
  kind: ItemKind;
  items: readonly Item[];
  hrefOf: HrefOf;
}

export const bugHunt: Section = {
  title: 'Bug Hunt',
  href: universeHref,
  done: 'solved',
  plural: 'bugs',
  icon: 'bug-hunt',
  kind: 'level',
  items: levels,
  hrefOf: levelHref,
};
export const incidentRoom: Section = {
  title: 'Incidents',
  href: incidentsHref,
  done: 'solved',
  plural: 'incidents',
  icon: 'incidents',
  kind: 'incident',
  items: incidents,
  hrefOf: incidentHref,
};
export const codeReview: Section = {
  title: 'Code review',
  href: reviewsHref,
  done: 'reviewed',
  plural: 'code reviews',
  icon: 'reviews',
  kind: 'review',
  items: reviews,
  hrefOf: reviewHref,
};
export const problemSet: Section = {
  title: 'Problems',
  href: problemsHref,
  done: 'solved',
  plural: 'problems',
  icon: 'problems',
  kind: 'problem',
  items: problems,
  hrefOf: problemHref,
};
export const labs: Section = {
  title: 'Labs',
  href: labsHref,
  done: 'solved',
  plural: 'labs',
  icon: 'labs',
  kind: 'lab',
  items: blueprints,
  hrefOf: blueprintHref,
};
export const lessonShelf: Section = {
  title: 'Lessons',
  href: learnHref,
  done: 'read',
  plural: 'lessons',
  icon: 'learn',
  kind: 'lesson',
  items: lessons,
  hrefOf: lessonHref,
};

/** Everything that can be started and solved, in the menu's order. */
export const practiceSections: readonly Section[] = [
  bugHunt,
  incidentRoom,
  codeReview,
  problemSet,
  labs,
];
