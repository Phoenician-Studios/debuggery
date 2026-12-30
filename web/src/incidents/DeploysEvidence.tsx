import type { Following } from './following.ts';
import { deployMentions } from './names.ts';
import { DiffView } from '../code/DiffView.tsx';
import { dayAndTime, spansYears } from './moments.ts';
import { PinButton } from './PinButton.tsx';
import { deployPin, type PinBoard } from './pins.ts';
import type { Deploy } from '../catalog/incidentRecording.ts';

interface DeploysEvidenceProps {
  deploys: readonly Deploy[];
  pinBoard: PinBoard;
  following: Following;
}

export function DeploysEvidence({ deploys, pinBoard, following }: DeploysEvidenceProps) {
  const newestFirst = [...deploys].sort((a, b) => b.at.localeCompare(a.at));
  const withYear = spansYears(deploys);
  return (
    <>
      <p className="evidence__about">
        A deploy puts a new version of the program live. These are the latest ones, newest first.
        Open one to see what changed. A deploy just before the trouble is worth a look, but that
        doesn’t make it the cause.
      </p>
      <ul className="evidence-cards">
        {newestFirst.map((deploy) => {
          const pin = deployPin(deploy);
          return (
            <li
              key={deploy.id}
              className="evidence-card"
              data-followed={
                following.current !== null && deployMentions(deploy, following.current)
              }
            >
              <details>
                <summary>
                  <span className="evidence-card__title">{deploy.title}</span>{' '}
                  <span className="evidence-card__meta">
                    #{deploy.id} · {deploy.author} · {dayAndTime(deploy.at, { withYear })}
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
