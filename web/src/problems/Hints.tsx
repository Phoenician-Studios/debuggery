import { useState } from 'react';
import { Prose } from '../practice/Prose.tsx';
import { useControlStyle } from '../useIsTakenOver.ts';

/** Shows the hints one at a time, so a player can stop as soon as one helps. */
export function Hints({ hints }: { hints: readonly string[] }) {
  const [shownCount, setShownCount] = useState(0);
  const controlStyle = useControlStyle();
  const left = hints.length - shownCount;

  return (
    <section className="hints" aria-label="Hints">
      <ol aria-live="polite">
        {hints.slice(0, shownCount).map((hint) => (
          <li key={hint}>
            <Prose markdown={hint} />
          </li>
        ))}
      </ol>
      {left > 0 && (
        <button
          type="button"
          className="button button--quiet"
          style={controlStyle}
          onClick={() => setShownCount(shownCount + 1)}
        >
          {shownCount === 0 ? 'Show a hint' : 'Show the next hint'} ({left} left)
        </button>
      )}
    </section>
  );
}
