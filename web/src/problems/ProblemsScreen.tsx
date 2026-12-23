import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { conceptName } from '../concepts/concepts.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { problemHref, trackHref } from '../practice/practiceRoute.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from './catalog.ts';
import { loadSolved } from './notebook.ts';
import '../practice/practice.css';

/** The list. It's a page of its own because the others bring the code editor with them. */
export default function ProblemsScreen({ store }: { store: KeyValueStore }) {
  const headingRef = usePageHeading();
  const solved = loadSolved(store);
  const solvedCount = problems.filter(({ id }) => solved.includes(id)).length;

  return (
    <div className="practice-list">
      <h1 ref={headingRef} tabIndex={-1}>
        Problems
      </h1>
      <p>
        Write a small function in TypeScript and run it against tests, some of which you can’t see.
        If an idea is new to you, start with the <a href={trackHref('javascript')}>lessons</a>.
      </p>
      <p className="practice-list__count">
        {solvedCount} of {problems.length} solved
      </p>
      <ul className="practice-list__items">
        {problems.map(({ id, title, difficulty, concepts }) => (
          <li key={id}>
            <a className="practice-card" href={problemHref(id)}>
              <span className="practice-card__title">{title}</span>
              <span className="practice-card__meta">
                <DifficultyLabel difficulty={difficulty} /> · {concepts.map(conceptName).join(', ')}
              </span>
              {solved.includes(id) && <span className="practice-card__done">Solved</span>}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
