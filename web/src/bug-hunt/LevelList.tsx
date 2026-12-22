import type { Recording } from '../levels/recording.ts';
import type { BestScores } from './progress.ts';
import { levelHref } from './useHashRoute.ts';

interface LevelListProps {
  levels: readonly Recording[];
  bestScores: BestScores;
}

export function LevelList({ levels, bestScores }: LevelListProps) {
  return (
    <section aria-labelledby="level-list-heading">
      <h1 id="level-list-heading">Bug Hunt</h1>
      <p className="intro">
        Each bug comes from real code that CI ran and recorded. Read the report, probe the code,
        find the faulty line and pick the fix that holds up. Fewer probes and wrong guesses means a
        higher score.
      </p>
      <ul className="level-list">
        {levels.map((level) => {
          const best = bestScores[level.id];
          return (
            <li key={level.id}>
              <a className="level-card" href={levelHref(level.id)}>
                <span className="level-card__title">{level.title}</span>
                <span className="level-card__meta">
                  {level.stack} · {level.difficulty}
                </span>
                <span className="level-card__topics">{level.topics.join(', ')}</span>
                <span className="level-card__best">
                  {best === undefined ? 'Not solved yet' : `Best: ${best}/100`}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
