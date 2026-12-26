import type { AdminTotals } from '../../../shared/adminTotals.ts';
import { practiceSections, type Section } from '../progress/sections.ts';

type Play = AdminTotals['plays'][number];

export interface PlayRow {
  id: string;
  title: string;
  /** Null for something that has left the site, which has no page to link to either. */
  section: string | null;
  href: string | null;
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

type ListedSection = Pick<Section, 'title' | 'items' | 'hrefOf'>;

/** Puts names to the counts, and finds what nobody has started. */
export function playReport(
  plays: readonly Play[],
  sections: readonly ListedSection[] = practiceSections,
): PlayReport {
  const listed = sections.map(({ title: section, items, hrefOf }) => ({
    section,
    items: items.map(({ id, title }) => ({ id, title, href: hrefOf(id) })),
  }));
  const pages = new Map(
    listed.flatMap(({ section, items }) =>
      items.map(({ id, title, href }) => [id, { title, section, href }] as const),
    ),
  );
  const played = plays.map(({ item: id, starts, solves }) => ({
    id,
    ...(pages.get(id) ?? { title: id, section: null, href: null }),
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
