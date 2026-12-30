import type { Depth } from '../subjects/depth.ts';
import type { LinkGroup } from './topicLinks.ts';

interface PageLinksProps {
  groups: readonly LinkGroup[];
  /** The depth the reader asked for. Links to anything else step back. */
  depth?: Depth | undefined;
}

/** Small links side by side, so a whole subject can be taken in at once. */
export function PageLinks({ groups, depth }: PageLinksProps) {
  return groups.map(({ name, links }) => (
    <div key={name ?? ''} className="page-links">
      {name && <h3>{name}</h3>}
      <ul>
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href} data-faded={depth !== undefined && link.depth !== depth}>
              {link.name} {link.detail && <span className="page-links__detail">{link.detail}</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ));
}
