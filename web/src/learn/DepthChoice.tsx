import { useId } from 'react';
import { depths, type Depth } from '../subjects/depth.ts';
import { depthNames } from '../subjects/depthNames.ts';

interface DepthChoiceProps {
  /** Undefined shows everything. */
  depth: Depth | undefined;
  onChange: (depth: Depth | undefined) => void;
}

/** Who each choice is for, in the reader's own words. */
const about = {
  all: 'Every subject from its start.',
  basics: 'You’re new to the subject and want the ideas the rest is built on.',
  everyday: 'You know the basics and want what comes up in most weeks on the job.',
  deep: 'You use it already and want what goes wrong under load, at scale or once in a while.',
};

/** Radio buttons that point every subject at its basics, its intermediate or its advanced part. */
export function DepthChoice({ depth, onChange }: DepthChoiceProps) {
  const name = useId();
  return (
    <div className="depth-choice">
      <fieldset>
        <legend>Show</legend>
        {[undefined, ...depths].map((choice) => (
          <label key={choice ?? 'all'}>
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              checked={choice === depth}
              onChange={() => onChange(choice)}
            />
            {choice ? depthNames[choice] : 'All'}
          </label>
        ))}
      </fieldset>
      <p role="status">{about[depth ?? 'all']}</p>
    </div>
  );
}
