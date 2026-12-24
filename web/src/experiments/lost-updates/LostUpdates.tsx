import { useState } from 'react';
import { Choice, Decision } from '../../fields/Decision.tsx';
import { ExperimentFrame } from '../ExperimentFrame.tsx';
import { canMove, people, playTurns, type Person, type Protection } from './shelf.ts';
import { detailsOf, nextStepOf, resultOf } from './words.ts';

const protections: readonly { id: Protection; name: string }[] = [
  { id: 'none', name: 'None: read, then save the new number' },
  { id: 'atomic', name: 'Atomic update: one statement that subtracts' },
  { id: 'lock', name: 'Pessimistic lock: select … for update' },
  { id: 'version', name: 'Optimistic lock: a version number' },
];

/** Two people change one row, in the order that the reader picks. */
export function LostUpdates() {
  const [protection, setProtection] = useState<Protection>('none');
  // Opens on the order that loses a change.
  const [turns, setTurns] = useState<readonly Person[]>(['Ana', 'Ben', 'Ana', 'Ben']);
  const shelf = playTurns(protection, turns);
  const last = shelf.log.at(-1);

  return (
    <ExperimentFrame
      question="Lost update: which orders are safe?"
      about="There are 10 jars. Ana takes one and Ben takes three. Change the protection to replay the same order, or start over and pick the order yourself."
      result={resultOf(shelf)}
      details={detailsOf(shelf)}
      lastStep={last && `${last.who} ${last.says}.`}
      picture={
        <ol className="turns">
          {shelf.log.map(({ who, says, jars }, index) => (
            <li key={index}>
              <span>
                <strong>{who}</strong> {says}
              </span>
              <span className="turns__stored">{jars} stored</span>
            </li>
          ))}
        </ol>
      }
    >
      <Decision name="Protection">
        {protections.map(({ id, name }) => (
          <Choice
            key={id}
            name="protection"
            isChosen={protection === id}
            onChoose={() => setProtection(id)}
          >
            {name}
          </Choice>
        ))}
      </Decision>
      <Decision name="Who goes next?">
        <div className="turns__buttons">
          {people.map((who) => {
            const isStuck = !canMove(shelf, who);
            return (
              <button
                key={who}
                type="button"
                className="button button--quiet"
                aria-disabled={isStuck}
                onClick={() => {
                  if (!isStuck) setTurns([...turns, who]);
                }}
              >
                {nextStepOf(shelf, protection, who)}
              </button>
            );
          })}
          <button type="button" className="text-button" onClick={() => setTurns([])}>
            Start over
          </button>
        </div>
      </Decision>
    </ExperimentFrame>
  );
}
