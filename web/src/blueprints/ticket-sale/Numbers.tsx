import type { Run } from './session.ts';
import { numberIds } from './targets.ts';
import { timings } from './timings.ts';
import { numberWording } from './wording.ts';
import { seconds } from './words.ts';

interface NumbersProps {
  /** Left out before the first run, when there are only goals. */
  run: Run | undefined;
  compared: Run | undefined;
}

/** What a run measured, each next to its goal. */
export function Numbers({ run, compared }: NumbersProps) {
  return (
    <section className="blueprint__numbers" aria-labelledby="numbers-heading">
      <h2 id="numbers-heading" className="visually-hidden">
        The numbers
      </h2>
      <ul className="numbers">
        {numberIds.map((id) => {
          const { name, goal, actual } = numberWording[id];
          const targetIn = (from: Run | undefined) =>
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
          name="95 of 100 answers within"
          value={run && seconds(run.result.answeredWithin)}
          goal={`No goal. After ${seconds(timings.patience)}, people give up`}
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
