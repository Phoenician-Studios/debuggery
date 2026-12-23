import type { TargetResult } from './targets.ts';
import { targetWording } from './wording.ts';

interface TargetListProps {
  targets: readonly TargetResult[];
  before?: readonly TargetResult[] | undefined;
}

export function TargetList({ targets, before }: TargetListProps) {
  return (
    <ul className="targets">
      {targets.map(({ id, isMet, actual }) => {
        const { goal, actual: inWords } = targetWording[id];
        const last = before?.find((target) => target.id === id);
        return (
          <li key={id} data-met={isMet}>
            <span className="targets__verdict">{isMet ? 'Met' : 'Missed'}</span>
            <span className="targets__goal">{goal}</span>
            <span className="targets__actual">
              <strong>{inWords(actual)}</strong>
              {last && <span className="targets__before"> Last run: {inWords(last.actual)}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
