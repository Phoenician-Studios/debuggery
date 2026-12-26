import {
  incidentsHref,
  interviewPracticeHref,
  labsHref,
  learnHref,
  problemsHref,
  progressHref,
  reviewsHref,
  universeHref,
} from '../addresses/hrefs.ts';
import type { SectionId } from '../addresses/place.ts';

interface MenuSection {
  id: SectionId;
  name: string;
  href: string;
}

/** Everything there is to solve, in order. In the menu it's behind Practice. */
export const practiceSections = [
  { id: 'bug-hunt', name: 'Bug Hunt', href: universeHref, about: 'Find and fix a bug' },
  {
    id: 'incidents',
    name: 'Incidents',
    href: incidentsHref,
    about: 'Find out why a live service fails',
  },
  {
    id: 'reviews',
    name: 'Code review',
    href: reviewsHref,
    about: 'Comment on a pull request',
  },
  {
    id: 'problems',
    name: 'Problems',
    href: problemsHref,
    about: 'Write a function that passes its tests',
  },
  { id: 'labs', name: 'Labs', href: labsHref, about: 'Repair a system design' },
] as const satisfies readonly (MenuSection & { about: string })[];

/** The sections with a place of their own in the menu, after Practice. */
export const menuSections = [
  { id: 'learn', name: 'Learn', href: learnHref },
  { id: 'interviews', name: 'Interviews', href: interviewPracticeHref },
  { id: 'progress', name: 'Progress', href: progressHref },
] as const satisfies readonly MenuSection[];

export const allSections: readonly MenuSection[] = [...practiceSections, ...menuSections];

export function isPracticeSection(section: SectionId | null): boolean {
  return practiceSections.some(({ id }) => id === section);
}
