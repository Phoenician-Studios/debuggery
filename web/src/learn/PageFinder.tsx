import { useId } from 'react';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { problemHref } from '../practice/practiceRoute.ts';
import type { ProblemSummary } from '../problems/problem.ts';
import type { FoundPage } from './findPages.ts';

interface PageFinderProps {
  search: string;
  onSearch: (search: string) => void;
  /** What the search found to read. */
  found: readonly FoundPage[];
  /** What it found to practice on. */
  foundProblems: readonly ProblemSummary[];
}

/** Looks up a page by its name, or by the name people usually give the idea. */
export function PageFinder({ search, onSearch, found, foundProblems }: PageFinderProps) {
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
        {isSearching && countText(found.length, foundProblems.length)}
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
      {foundProblems.length > 0 && (
        <>
          <h2 className="page-finder__problems">Write it yourself</h2>
          <ul className="page-finder__results">
            {foundProblems.map(({ id, title, difficulty }) => (
              <li key={id}>
                <a className="lesson-link" href={problemHref(id)}>
                  <span className="lesson-link__title">{title}</span>
                  <span className="lesson-link__meta">
                    Problem · <DifficultyLabel difficulty={difficulty} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function countText(pages: number, problems: number): string {
  const counts = [counted(pages, 'page'), counted(problems, 'problem')].filter(Boolean);
  return counts.join(' and ') || 'Nothing about that yet. Try another word for it.';
}

function counted(count: number, unit: string): string {
  if (count === 0) return '';
  return count === 1 ? `1 ${unit}` : `${count} ${unit}s`;
}
