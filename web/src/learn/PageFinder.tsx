import { useId } from 'react';
import type { FoundPage } from './findPages.ts';

interface PageFinderProps {
  search: string;
  onSearch: (search: string) => void;
  /** What the search found. */
  found: readonly FoundPage[];
}

/** Looks up a page by its name, or by the name people usually give the idea. */
export function PageFinder({ search, onSearch, found }: PageFinderProps) {
  const id = useId();
  const isSearching = search.trim() !== '';
  return (
    <div role="search" className="page-finder">
      <label htmlFor={id}>Look something up</label>
      <input
        id={id}
        type="search"
        value={search}
        autoComplete="off"
        aria-describedby={`${id}-hint`}
        onChange={(event) => onSearch(event.target.value)}
      />
      <p id={`${id}-hint`} className="page-finder__hint">
        Try “closures”, “N+1” or “idempotency”.
      </p>
      <p role="status" className="page-finder__count">
        {isSearching && countText(found.length)}
      </p>
      {isSearching && found.length > 0 && (
        <ul className="page-finder__results">
          {found.map(({ page, subject }) => (
            <li key={page.href}>
              <a className="lesson-link" href={page.href}>
                <span className="lesson-link__title">{page.title}</span>
                <span>{page.summary}</span>
                <span className="lesson-link__meta">
                  {subject.name} · {page.minutes} min
                </span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function countText(count: number): string {
  if (count === 0) return 'Nothing about that yet. Try another word for it.';
  return count === 1 ? '1 page' : `${count} pages`;
}
