import type { AdminTotals } from '../../../shared/adminTotals.ts';
import { practiceSections } from '../progress/sections.ts';
import { sitePages, type ListedSection, type SitePage } from './sitePages.ts';

type Play = AdminTotals['plays'][number];

export interface PlayRow extends SitePage {
  id: string;
  starts: number;
  solves: number;
  /** Null without a start to compare the solves with. */
  percentSolved: number | null;
}

export interface PlayReport {
  /** The most started first. Among equals, the ones that people gave up on more often. */
  played: PlayRow[];
  notStarted: { section: string; items: { id: string; title: string; href: string }[] }[];
}

/** Puts names to the counts, and finds what nobody has started. */
export function playReport(
  plays: readonly Play[],
  sections: readonly ListedSection[] = practiceSections,
): PlayReport {
  const listed = sections.map(({ title: section, items, hrefOf }) => ({
    section,
    items: items.map(({ id, title }) => ({ id, title, href: hrefOf(id) })),
  }));
  const pageOf = sitePages(sections);
  const played = plays.map(({ item: id, starts, solves }) => ({
    id,
    ...pageOf(id),
    starts,
    solves,
    percentSolved: starts > 0 ? Math.round((100 * solves) / starts) : null,
  }));
  const playedIds = new Set(plays.map(({ item }) => item));
  return {
    played: played.sort(
      (a, b) => b.starts - a.starts || (a.percentSolved ?? 0) - (b.percentSolved ?? 0),
    ),
    notStarted: listed
      .map(({ section, items }) => ({
        section,
        items: items.filter(({ id }) => !playedIds.has(id)),
      }))
      .filter(({ items }) => items.length > 0),
  };
}
