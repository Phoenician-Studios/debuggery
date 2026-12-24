import { PartHeading } from '../parts/PartHeading.tsx';

interface HintListProps {
  hints: readonly string[];
  openedCount: number;
  onOpen: () => void;
}

/** Hints are free. Someone new to this should be able to get to the end. */
export function HintList({ hints, openedCount, onOpen }: HintListProps) {
  const remaining = hints.length - openedCount;
  return (
    <section className="hints" aria-labelledby="hints-heading">
      <PartHeading kind="clue" id="hints-heading">
        Stuck?
      </PartHeading>
      {openedCount > 0 && (
        <ol>
          {hints.slice(0, openedCount).map((hint) => (
            <li key={hint}>{hint}</li>
          ))}
        </ol>
      )}
      {remaining > 0 ? (
        <button type="button" className="button button--quiet" onClick={onOpen}>
          {openedCount === 0 ? 'Show a hint' : 'Show the next hint'}
        </button>
      ) : (
        <p>That’s every hint.</p>
      )}
      {openedCount === 0 && <p>{hints.length} hints, all free.</p>}
    </section>
  );
}
