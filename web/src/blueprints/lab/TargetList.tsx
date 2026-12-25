import type { PromiseWording } from './lab.ts';
import type { Run } from './session.ts';

interface TargetListProps {
  promises: readonly PromiseWording[];
  /** Left out before the first run, when there's nothing to judge. */
  run?: Run<unknown> | undefined;
  compared?: Run<unknown> | undefined;
}

/** The targets that aren't a number to reach. The others are with the numbers. */
export function TargetList({ promises, run, compared }: TargetListProps) {
  return (
    <ul className="targets">
      {promises.map(({ id, goal, actual }) => {
        const targetIn = (from: Run<unknown> | undefined) =>
          from?.result.targets.find((target) => target.id === id);
        const target = targetIn(run);
        const before = targetIn(compared);
        return (
          <li key={id} data-met={target?.isMet}>
            {target && <span className="targets__verdict">{target.isMet ? 'Met' : 'Missed'}</span>}{' '}
            <span className="targets__goal">{goal}</span>{' '}
            {target && (
              <span className="targets__actual">
                <strong>{actual(target.actual)}</strong>
                {before && (
                  <span className="targets__before">
                    {' '}
                    Run {compared?.number}: {actual(before.actual)}
                  </span>
                )}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
