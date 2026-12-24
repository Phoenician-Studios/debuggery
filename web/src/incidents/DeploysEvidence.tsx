import type { Following } from './following.ts';
import { deployMentions } from './names.ts';
import { DiffView } from './DiffView.tsx';
import { dayAndTime } from './moments.ts';
import { PinButton } from './PinButton.tsx';
import { deployPin, type PinBoard } from './pins.ts';
import type { Deploy } from './recording.ts';

interface DeploysEvidenceProps {
  deploys: readonly Deploy[];
  pinBoard: PinBoard;
  following: Following;
}

export function DeploysEvidence({ deploys, pinBoard, following }: DeploysEvidenceProps) {
  const newestFirst = [...deploys].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <p className="evidence__about">
        What changed on the live site lately, newest first. Open one to see its code. A deploy just
        before the trouble is worth a look, but that doesn’t make it the cause.
      </p>
      <ul className="deploys">
        {newestFirst.map((deploy) => {
          const pin = deployPin(deploy);
          return (
            <li
              key={deploy.id}
              className="deploy"
              data-followed={
                following.current !== null && deployMentions(deploy, following.current)
              }
            >
              <details>
                <summary>
                  <span className="deploy__title">{deploy.title}</span>{' '}
                  <span className="deploy__meta">
                    #{deploy.id} · {deploy.author} · {dayAndTime(deploy.at)}
                  </span>
                </summary>
                {deploy.changes.map((diff) => (
                  <DiffView key={diff.path} diff={diff} />
                ))}
              </details>
              <PinButton
                isPinned={pinBoard.isPinned(pin.id)}
                what={`deploy ${deploy.id}`}
                onClick={() => pinBoard.toggle(pin)}
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}
