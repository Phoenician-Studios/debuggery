import type { SitePage } from './sitePages.ts';

/** The first cell of a row about something people play: its title, and the section it's in. */
export function PageCell({ title, section, href }: SitePage) {
  return (
    <th scope="row">
      {href ? <a href={href}>{title}</a> : title}{' '}
      <span className="totals-table__detail">{section ?? 'No longer on the site'}</span>
    </th>
  );
}
