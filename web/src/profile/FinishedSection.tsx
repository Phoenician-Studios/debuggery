import { saveStatusText } from '../account/saveStatusText.ts';
import { progressHref } from '../addresses/hrefs.ts';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { overviewOf } from '../progress/activities.ts';
import type { SaveStatus } from '../progress-sync/useAccount.ts';
import { FinishedCard } from './FinishedCard.tsx';
import { finishedRecordOf } from './finishedRecord.ts';

interface FinishedSectionProps {
  store: ClearableStore;
  saveStatus: SaveStatus;
}

/** What the player has finished, or for somebody new, what there is and where to start. */
export function FinishedSection({ store, saveStatus }: FinishedSectionProps) {
  const record = finishedRecordOf(store);
  const hasFinished = record.some(({ done }) => done > 0);
  // Until the account has answered, a new browser can't tell a new player from a returning one.
  const isNew = !hasFinished && saveStatus === 'saved';
  return (
    <section aria-labelledby="finished-heading">
      <h2 id="finished-heading">{hasFinished ? 'What you’ve done' : 'What there is to do'}</h2>
      {isNew ? <FirstStep store={store} /> : <p>{saveStatusText[saveStatus]}</p>}
      <ul className="finished-cards">
        {record.map((kind) => (
          <FinishedCard key={kind.title} kind={kind} />
        ))}
      </ul>
      <p>
        <a href={progressHref}>See your progress</a> for what you left half done and what to do
        next.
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
      <p>Nothing here is done yet. Everything you solve and read is counted here.</p>
      {step && (
        <a className="button" href={step.href}>
          {leftOff ? 'Continue' : 'Start'}: {step.title}
        </a>
      )}
    </div>
  );
}
