import type { Design } from './design.ts';
import { costOf } from './design.ts';
import type { Run } from './session.ts';
import { designWording } from './wording.ts';
import { count, percent } from './words.ts';

interface RunListProps {
  runs: readonly Run[];
  /** The runs that can be compared with the latest. */
  comparable: readonly Run[];
  compared: Run | undefined;
  onCompare: (number: number) => void;
  onReuse: (design: Design) => void;
}

/** Every run so far, newest first. */
export function RunList({ runs, comparable, compared, onCompare, onReuse }: RunListProps) {
  return (
    <section className="run-list" aria-labelledby="run-list-heading">
      <h2 id="run-list-heading">Your runs</h2>
      <ol reversed>
        {runs.toReversed().map((run, index) => (
          <li key={run.number}>
            <p>
              <strong>Run {run.number}</strong>
              {run.night === 'second' && ', second night'}: {summaryOf(run)}
            </p>
            <p className="run-list__design">{designWording(run.design)}</p>
            <p className="run-list__actions">
              {index === 0 && 'Showing now'}
              {comparable.includes(run) && (
                <button
                  type="button"
                  className="text-button"
                  aria-pressed={run === compared}
                  onClick={() => onCompare(run.number)}
                >
                  Compare with run {run.number}
                </button>
              )}
              <button type="button" className="text-button" onClick={() => onReuse(run.design)}>
                Use the design of run {run.number}
              </button>
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function summaryOf({ design, result: { targets } }: Run): string {
  const actual = (id: string) => targets.find((target) => target.id === id)?.actual ?? 0;
  const met = targets.filter(({ isMet }) => isMet).length;
  return [
    `${met} of ${targets.length} targets`,
    `${count(actual('sells'))} sold`,
    `${percent(actual('answers'))} slow or failed`,
    `$${costOf(design)}`,
  ].join(', ');
}
