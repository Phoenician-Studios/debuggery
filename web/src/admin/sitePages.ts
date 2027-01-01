import { practiceSections, type Section } from '../progress/sections.ts';

export type ListedSection = Pick<Section, 'title' | 'items' | 'hrefOf'>;

export interface SitePage {
  title: string;
  /** Null for something that has left the site, which has no page to link to either. */
  section: string | null;
  href: string | null;
}

/** Finds the page of a bug, an incident, a code review, a problem or a lab by its id. */
export function sitePages(
  sections: readonly ListedSection[] = practiceSections,
): (id: string) => SitePage {
  const pages = new Map(
    sections.flatMap(({ title: section, items, hrefOf }) =>
      items.map(({ id, title }) => [id, { title, section, href: hrefOf(id) }] as const),
    ),
  );
  return (id) => pages.get(id) ?? { title: id, section: null, href: null };
}
