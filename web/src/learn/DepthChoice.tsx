import { useId } from 'react';
import type { Depth } from '../lessons/tracks.ts';
import { depths } from './depths.ts';

interface DepthChoiceProps {
  /** Undefined shows everything. */
  depth: Depth | undefined;
  onChange: (depth: Depth | undefined) => void;
}

const everything = { id: undefined, name: 'Everything', about: 'Every subject from its start.' };

/** Radio buttons that point every subject at its basics, its everyday parts or its hard parts. */
export function DepthChoice({ depth, onChange }: DepthChoiceProps) {
  const name = useId();
  const choices = [everything, ...depths];
  return (
    <div className="depth-choice">
      <fieldset>
        <legend>Show me</legend>
        {choices.map((choice) => (
          <label key={choice.name}>
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              checked={choice.id === depth}
              onChange={() => onChange(choice.id)}
            />
            {choice.name}
          </label>
        ))}
      </fieldset>
      <p role="status">{choices.find(({ id }) => id === depth)?.about}</p>
    </div>
  );
}
