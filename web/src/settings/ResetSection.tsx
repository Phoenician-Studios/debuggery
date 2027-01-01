import { useState } from 'react';
import { FocusedStatus, type AccountMessage } from '../account/FocusedStatus.tsx';
import type { Player } from '../account/session.ts';
import type { ClearableStore } from '../storage/store.ts';
import { hasSomethingToReset } from './hasSomethingToReset.ts';
import { ResetDialog } from './ResetDialog.tsx';

const resetDone: AccountMessage = { text: 'Your progress is reset. Your settings are the same.' };

interface ResetSectionProps {
  store: ClearableStore;
  player: Player | null;
  /** Called once the store is cleared. */
  onReset: () => void;
}

/** Starting over, with what that deletes and what it means on a shared computer. */
export function ResetSection({ store, player, onReset }: ResetSectionProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [message, setMessage] = useState<AccountMessage | null>(null);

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
        {player && ' To keep the progress in your own account, sign out before you reset.'}
      </p>
      <div className="settings__final">
        <h3>Reset my progress</h3>
        {player?.standing === 'blocked' ? (
          <p>
            You can’t reset your progress while your account is blocked. To clear only this browser,
            sign out first.
          </p>
        ) : (
          <>
            <p>
              Deletes everything you’ve solved, read and written in this browser
              {player && ', and the progress in your account'}. Your settings stay. You can’t undo
              it.
            </p>
            {hasSomethingToReset(store) ? (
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
          </>
        )}
      </div>
      {isConfirming && (
        <ResetDialog store={store} onKeep={() => setIsConfirming(false)} onReset={handleReset} />
      )}
    </section>
  );
}
