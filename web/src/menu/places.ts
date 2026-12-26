import {
  adminHref,
  incidentsHref,
  reviewsHref,
  parseRoute,
  universeHref,
  isHome,
} from '../bug-hunt/useHashRoute.ts';
import { viewAt } from '../level-list/lastView.ts';
import type { LoadingShape } from '../Loading.tsx';
import { parseDsaRoute } from '../dsa/dsaRoute.ts';
import { labsHref, learnHref, parsePracticeRoute } from '../practice/practiceRoute.ts';

export const progressHref = '/#/progress';
export const accountHref = '/#/account';

/** The menu, in order. */
export const sections = [
  { id: 'bug-hunt', name: 'Bug Hunt', href: universeHref },
  { id: 'incidents', name: 'Incidents', href: incidentsHref },
  { id: 'labs', name: 'Labs', href: labsHref },
  { id: 'learn', name: 'Learn', href: learnHref },
  { id: 'progress', name: 'Progress', href: progressHref },
] as const;

export type SectionId = (typeof sections)[number]['id'];

export interface Place {
  /** The section to mark in the menu. The home page and lost addresses have none. */
  section: SectionId | null;
  /** Something to solve is open, so a phone gives it the room the menu would take. */
  isWorkspace: boolean;
}

/** What to show in place of the page at an address while it downloads. */
export function shapeOf(address: string): LoadingShape {
  const { section, isWorkspace } = placeOf(address);
  if (isWorkspace) return 'workspace';
  if (section === 'bug-hunt' && viewAt(address) === 'galaxy') return 'map';
  const practice = parsePracticeRoute(address);
  const isText =
    section === null ||
    parseDsaRoute(address) ||
    practice?.screen === 'lesson' ||
    practice?.screen === 'interview' ||
    practice?.screen === 'question' ||
    practice?.screen === 'track';
  return isText ? 'article' : 'list';
}

/** Where an address is in the menu. */
export function placeOf(address: string): Place {
  const listed = sections.find(({ href }) => href === address);
  if (listed) return { section: listed.id, isWorkspace: false };
  if ([adminHref, reviewsHref].includes(address) || viewAt(address) === 'list')
    return { section: 'bug-hunt', isWorkspace: false };
  if (parseDsaRoute(address)) return { section: 'learn', isWorkspace: false };

  const practice = parsePracticeRoute(address);
  if (practice?.screen === 'blueprint') return { section: 'labs', isWorkspace: true };
  if (practice) return { section: 'learn', isWorkspace: practice.screen === 'problem' };
  if (isHome(address)) return { section: null, isWorkspace: false };

  const { screen } = parseRoute(address);
  if (screen === 'incident') return { section: 'incidents', isWorkspace: true };
  if (screen === 'lost') return { section: null, isWorkspace: false };
  return { section: 'bug-hunt', isWorkspace: screen === 'level' || screen === 'review' };
}
