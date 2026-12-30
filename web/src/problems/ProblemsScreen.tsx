import type { KeyValueStore } from '../storage/store.ts';
import { difficulties, type Difficulty } from '../difficulty/difficulty.ts';
import { DifficultyLabel } from '../difficulty/DifficultyLabel.tsx';
import { problemHref, trackHref } from '../addresses/hrefs.ts';
import { usePageHeading } from '../practice/usePageHeading.ts';
import { problems } from '../catalog/problems.ts';
import { describeConcepts } from './ideas.ts';
import { loadDraft, loadLastEdited, loadSolved } from '../problem-notebook/notebook.ts';
import type { ProblemSummary } from '../catalog/problemSpec.ts';
import { whereToGo } from './whereToGo.ts';
import '../practice/practice.css';

/** The list. It's a page of its own because the others bring the code editor with them. */
export default function ProblemsScreen({ store }: { store: KeyValueStore }) {
  const headingRef = usePageHeading();
  const solved = loadSolved(store);
  const isStarted = ({ id }: ProblemSummary) =>
    !solved.includes(id) && loadDraft(store, id) !== null;
  const next = whereToGo(problems, solved, loadLastEdited(store));

  return (
    <div className="practice-list practice-list--wide">
      <h1 ref={headingRef} tabIndex={-1}>
        Problems
      </h1>
      <p>
        Write a small function in TypeScript, or a query in SQL, and run it against tests, some of
        which you can’t see. If an idea is new to you, start with the{' '}
        <a href={trackHref('javascript')}>lessons</a>.
      </p>
      {next && (
        <NextProblem problem={next} isStarted={isStarted(next)} isFirst={solved.length === 0} />
      )}
      {difficulties.map((difficulty) => (
        <ProblemGroup
          key={difficulty}
          difficulty={difficulty}
          members={problems.filter((problem) => problem.difficulty === difficulty)}
          solved={solved}
          isStarted={isStarted}
        />
      ))}
    </div>
  );
}

interface NextProblemProps {
  problem: ProblemSummary;
  isStarted: boolean;
  isFirst: boolean;
}

function NextProblem({ problem, isStarted, isFirst }: NextProblemProps) {
  const [note, action] = isStarted
    ? ['Your code is still there.', 'Continue with']
    : isFirst
      ? ['Not sure where to start? This is one of the easiest.', 'Start with']
      : ['Ready for another?', 'Next:'];
  return (
    <p className="practice-list__next">
      <span>{note}</span>
      <a className="button" href={problemHref(problem.id)}>
        {action} {problem.title}&nbsp;→
      </a>
    </p>
  );
}

interface ProblemGroupProps {
  difficulty: Difficulty;
  members: readonly ProblemSummary[];
  solved: readonly string[];
  isStarted: (problem: ProblemSummary) => boolean;
}

function ProblemGroup({ difficulty, members, solved, isStarted }: ProblemGroupProps) {
  const solvedCount = members.filter(({ id }) => solved.includes(id)).length;
  return (
    <section aria-labelledby={`${difficulty}-problems`}>
      <div className="practice-list__group">
        <h2 id={`${difficulty}-problems`}>
          <DifficultyLabel difficulty={difficulty} />
        </h2>
        <span className="practice-list__count">
          {solvedCount} of {members.length} solved
        </span>
      </div>
      <ul className="practice-list__items">
        {members.map((problem) => (
          <li key={problem.id}>
            <a className="practice-card" href={problemHref(problem.id)}>
              <span className="practice-card__title">{problem.title}</span>
              <span className="practice-card__meta">
                {problem.language === 'sql' && 'SQL · '}
                {describeConcepts(problem, solved.includes(problem.id))}
              </span>
              {solved.includes(problem.id) && <span className="practice-card__done">Solved</span>}
              {isStarted(problem) && <span className="practice-card__started">Started</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
