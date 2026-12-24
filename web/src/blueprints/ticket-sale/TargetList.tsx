import type { Run } from './session.ts';
import { promiseIds } from './targets.ts';
import { promiseWording } from './wording.ts';

interface TargetListProps {
  /** Left out before the first run, when there's nothing to judge. */
  run?: Run | undefined;
  compared?: Run | undefined;
}

/** The targets that aren't a number to reach. The others are with the numbers. */
export function TargetList({ run, compared }: TargetListProps) {
  return (
    <ul className="targets">
      {promiseIds.map((id) => {
        const { goal, actual } = promiseWording[id];
        const targetIn = (from: Run | undefined) =>
          from?.result.targets.find((target) => target.id === id);
        const target = targetIn(run);
        const before = targetIn(compared);
        return (
          <li key={id} data-met={target?.isMet}>
            {target && <span className="targets__verdict">{target.isMet ? 'Met' : 'Missed'}</span>}
            <span className="targets__goal">{goal}</span>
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
