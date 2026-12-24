import type { Run } from './session.ts';
import type { TargetResult } from './targets.ts';
import { targetWording } from './wording.ts';

/** What a design has to reach, before there's a run to judge. */
export function TargetGoals() {
  return (
    <ul className="targets targets--goals">
      {Object.entries(targetWording).map(([id, { goal }]) => (
        <li key={id}>{goal}</li>
      ))}
    </ul>
  );
}

interface TargetListProps {
  targets: readonly TargetResult[];
  before?: Run | undefined;
}

export function TargetList({ targets, before }: TargetListProps) {
  return (
    <ul className="targets">
      {targets.map(({ id, isMet, actual }) => {
        const { goal, actual: inWords } = targetWording[id];
        const last = before?.result.targets.find((target) => target.id === id);
        return (
          <li key={id} data-met={isMet}>
            <span className="targets__verdict">{isMet ? 'Met' : 'Missed'}</span>
            <span className="targets__goal">{goal}</span>
            <span className="targets__actual">
              <strong>{inWords(actual)}</strong>
              {last && (
                <span className="targets__before">
                  {' '}
                  Run {before?.number}: {inWords(last.actual)}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
