import type { NumberWording, RushNames } from './lab.ts';
import type { Run } from './session.ts';

interface RunListProps<Design, Crowd extends object> {
  numbers: readonly NumberWording[];
  rushes: RushNames;
  /** Every decision of a design in one line. */
  describe: (design: Design) => string;
  describeCrowd: ((crowd: Crowd) => string) | undefined;
  runs: readonly Run<Design, Crowd>[];
  /** The runs that can be compared with the latest. */
  comparable: readonly Run<Design, Crowd>[];
  compared: Run<Design, Crowd> | undefined;
  onCompare: (number: number) => void;
  onReuse: (design: Design) => void;
}

/** Every run so far, newest first. */
export function RunList<Design, Crowd extends object>(props: RunListProps<Design, Crowd>) {
  const {
    numbers,
    rushes,
    describe,
    describeCrowd,
    runs,
    comparable,
    compared,
    onCompare,
    onReuse,
  } = props;
  return (
    <section className="run-list" aria-labelledby="run-list-heading">
      <h2 id="run-list-heading">Your runs</h2>
      <ol reversed>
        {runs.toReversed().map((run, index) => (
          <li key={run.number}>
            <p>
              <strong>Run {run.number}</strong>
              {run.rush === 'second' && `, ${rushes.second}`}
              {typeof run.rush === 'object' && ', your own crowd'}: {summaryOf(run, numbers)}
            </p>
            {typeof run.rush === 'object' && describeCrowd && (
              <p className="run-list__design">{describeCrowd(run.rush.ownCrowd)}</p>
            )}
            <p className="run-list__design">{describe(run.design)}</p>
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

function summaryOf({ result: { targets } }: Run<unknown>, numbers: readonly NumberWording[]) {
  const met = targets.filter(({ isMet }) => isMet).length;
  const measured = numbers.map(({ id, short }) =>
    short(targets.find((target) => target.id === id)?.actual ?? 0),
  );
  return [`${met} of ${targets.length} targets`, ...measured].join(', ');
}
