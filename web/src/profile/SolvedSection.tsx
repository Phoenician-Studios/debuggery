import { saveStatusText } from '../account/saveStatusText.ts';
import { progressHref } from '../addresses/hrefs.ts';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { overviewOf } from '../progress/activities.ts';
import type { SaveStatus } from '../progress-sync/useAccount.ts';
import { SolvedCard } from './SolvedCard.tsx';
import { solvedRecordOf } from './solvedRecord.ts';

interface SolvedSectionProps {
  store: ClearableStore;
  saveStatus: SaveStatus;
}

/** What the player has solved, or for somebody new, what there is and where to start. */
export function SolvedSection({ store, saveStatus }: SolvedSectionProps) {
  const record = solvedRecordOf(store);
  const hasSolved = record.some(({ done }) => done > 0);
  // Until the account has answered, a new browser can't tell a new player from a returning one.
  const isNew = !hasSolved && saveStatus === 'saved';
  return (
    <section aria-labelledby="solved-heading">
      <h2 id="solved-heading">{hasSolved ? 'What you’ve solved' : 'What there is to solve'}</h2>
      {isNew ? <FirstStep store={store} /> : <p>{saveStatusText[saveStatus]}</p>}
      <ul className="solved-cards">
        {record.map((kind) => (
          <SolvedCard key={kind.title} kind={kind} />
        ))}
      </ul>
      <p>
        <a href={progressHref}>See your progress</a> for what to do next, and for the labs and
        lessons you’ve done in this browser.
      </p>
    </section>
  );
}

/** The same thing to do that the Progress page leads with. */
function FirstStep({ store }: { store: ClearableStore }) {
  const [activity] = overviewOf(store).practice;
  const leftOff = activity?.halfDone[0];
  const step = leftOff ?? activity?.next;
  return (
    <div className="profile-first-step">
      <p>Nothing here is solved yet. What you solve is counted here, on every device you use.</p>
      {step && (
        <a className="button" href={step.href}>
          {leftOff ? 'Continue' : 'Start'}: {step.title}
        </a>
      )}
    </div>
  );
}
