import {
  incidentsHref,
  labsHref,
  learnHref,
  progressHref,
  universeHref,
} from '../addresses/hrefs.ts';
import type { SectionId } from '../addresses/place.ts';

/** The menu, in order. */
export const sections = [
  { id: 'bug-hunt', name: 'Bug Hunt', href: universeHref },
  { id: 'incidents', name: 'Incidents', href: incidentsHref },
  { id: 'labs', name: 'Labs', href: labsHref },
  { id: 'learn', name: 'Learn', href: learnHref },
  { id: 'progress', name: 'Progress', href: progressHref },
] as const satisfies readonly { id: SectionId; name: string; href: string }[];
