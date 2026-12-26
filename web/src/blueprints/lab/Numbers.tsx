import { seconds } from './format.ts';
import type { NumberWording } from './lab.ts';
import type { Run } from './session.ts';

interface NumbersProps {
  numbers: readonly NumberWording[];
  /** Seconds before people give up on a response. */
  patience: number;
  /** Left out before the first run, when there are only targets. */
  run: Run<unknown> | undefined;
  compared: Run<unknown> | undefined;
}

/** What a run measured, each next to its target. */
export function Numbers({ numbers, patience, run, compared }: NumbersProps) {
  return (
    <section className="blueprint__numbers" aria-labelledby="numbers-heading">
      <h2 id="numbers-heading" className="visually-hidden">
        The numbers
      </h2>
      <ul className="numbers">
        {numbers.map(({ id, name, goal, actual }) => {
          const targetIn = (from: Run<unknown> | undefined) =>
            from?.result.targets.find((target) => target.id === id);
          const target = targetIn(run);
          const before = targetIn(compared);
          return (
            <NumberTile
              key={id}
              name={name}
              value={target && actual(target.actual)}
              goal={goal}
              isMet={target?.isMet}
              before={before && `Run ${compared?.number}: ${actual(before.actual)}`}
            />
          );
        })}
        <NumberTile
          name="95 of 100 responses within"
          value={run && seconds(run.result.answeredWithin)}
          goal={`No target. After ${seconds(patience)}, people give up`}
          before={compared && `Run ${compared.number}: ${seconds(compared.result.answeredWithin)}`}
        />
      </ul>
    </section>
  );
}

interface NumberTileProps {
  name: string;
  value: string | undefined;
  goal: string;
  isMet?: boolean | undefined;
  before: string | undefined;
}

function NumberTile({ name, value, goal, isMet, before }: NumberTileProps) {
  return (
    <li className="number" data-met={isMet}>
      <span className="number__name">{name}</span>
      {value === undefined ? (
        <span className="number__value">
          <span aria-hidden="true">–</span>
          <span className="visually-hidden">Not run yet</span>
        </span>
      ) : (
        <strong className="number__value">{value}</strong>
      )}
      <span className="number__goal">
        {isMet !== undefined && (
          <span className="number__verdict">{isMet ? 'Met. ' : 'Missed. '}</span>
        )}
        {goal}
      </span>
      {before && <span className="number__before">{before}</span>}
    </li>
  );
}
