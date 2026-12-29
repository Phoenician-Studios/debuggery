import type { ReactNode } from 'react';
import type { ClearableStore } from '../storage/store.ts';
import type { ItemId } from '../catalog/itemId.ts';
import { PartHeading } from '../parts/PartHeading.tsx';
import type { Suggestion } from './suggestion.ts';
import { useSuggestion } from './useSuggestion.ts';
import { WholePathLink } from './WholePathLink.tsx';
import './next-step.css';

interface NextStepProps {
  store: ClearableStore;
  /** What was just finished. */
  currentId: ItemId;
  /** The next one in the same list. Undefined after the last. */
  inList: Suggestion | undefined;
  /** What to say when there's nothing left in that list. */
  finished: string;
  /** What builds on it, such as the lesson behind it. Anything an account keeps also gets a `SaveInvitation`. */
  children?: ReactNode;
}

/** The end of a finished page: one thing to do next, and under it what builds on this one. */
export function NextStep({ store, currentId, inList, finished, children }: NextStepProps) {
  const suggestion = useSuggestion(store, currentId, inList);
  return (
    <section className="next-step" aria-labelledby="next-step-heading">
      <PartHeading kind="task" id="next-step-heading">
        What’s next
      </PartHeading>
      {!inList && <p>{finished}</p>}
      {suggestion && (
        <a className="button" href={suggestion.href}>
          {suggestion.label} →
        </a>
      )}
      <WholePathLink suggestion={suggestion} />
      {children}
    </section>
  );
}
