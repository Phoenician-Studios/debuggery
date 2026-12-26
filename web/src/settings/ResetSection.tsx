import { useState } from 'react';
import { FocusedStatus, type AccountMessage } from '../account/FocusedStatus.tsx';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import { ResetDialog } from '../player-progress/ResetDialog.tsx';

const resetDone: AccountMessage = { text: 'Your progress is reset. Your settings are the same.' };

interface ResetSectionProps {
  store: ClearableStore;
  isSignedIn: boolean;
  /** Called once the store is cleared. */
  onReset: () => void;
}

/** Starting over, with what that deletes and what it means on a shared computer. */
export function ResetSection({ store, isSignedIn, onReset }: ResetSectionProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [message, setMessage] = useState<AccountMessage | null>(null);
  const { hasSomethingToReset } = readPlayerProgress(store);

  function handleReset() {
    setIsConfirming(false);
    onReset();
    setMessage(resetDone);
  }

  return (
    <section>
      <h2>Your progress</h2>
      <FocusedStatus message={message} className="settings__message" />
      <p>
        On a shared computer, the next person who signs in here gets the progress in this browser
        added to their account. A reset prevents that.
        {isSignedIn && ' To keep the progress in your own account, sign out before you reset.'}
      </p>
      <div className="settings__final">
        <h3>Reset my progress</h3>
        <p>
          Deletes everything you’ve solved, read and written in this browser
          {isSignedIn && ', and the progress in your account'}. Your settings stay. You can’t undo
          it.
        </p>
        {hasSomethingToReset ? (
          <button
            type="button"
            className="button button--danger"
            onClick={() => {
              setMessage(null);
              setIsConfirming(true);
            }}
          >
            Reset my progress
          </button>
        ) : (
          <p className="settings__nothing">There’s nothing to reset.</p>
        )}
      </div>
      {isConfirming && (
        <ResetDialog store={store} onKeep={() => setIsConfirming(false)} onReset={handleReset} />
      )}
    </section>
  );
}
