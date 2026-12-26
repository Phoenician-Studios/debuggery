import { useState } from 'react';
import { deleteOutcome, signOutEverywhereOutcome } from '../account/accountPageOutcomes.ts';
import { DeleteAccountDialog } from '../account/DeleteAccountDialog.tsx';
import { FocusedStatus } from '../account/FocusedStatus.tsx';
import { nameOf } from '../account/session.ts';
import { useAccountRequest } from '../account/useAccountRequest.ts';
import type { Account } from '../progress-sync/useAccount.ts';

interface AccountActionsProps {
  account: Pick<Account, 'session' | 'signOutEverywhere' | 'deleteAccount'>;
}

/** The ways to leave an account. Signed out, all it can have is how the last one went. */
export function AccountActions({ account }: AccountActionsProps) {
  const { session, signOutEverywhere, deleteAccount } = account;
  const { isRunning, message, run } = useAccountRequest();
  const [isConfirming, setIsConfirming] = useState(false);
  const player = session?.player;

  function handleDelete() {
    setIsConfirming(false);
    void run(deleteAccount, deleteOutcome);
  }

  return (
    <>
      {player && <h2>Your account</h2>}
      <FocusedStatus message={message} className="settings__message" />
      {player && (
        <section aria-label="Your account">
          <p>
            You’re signed in as <strong>{nameOf(player)}</strong>.
          </p>
          <h3>Sign out everywhere</h3>
          <p>
            Signs you out of every browser, this one too. Your account stays, and so does the
            progress in those browsers.
          </p>
          <button
            type="button"
            className="button button--quiet"
            disabled={isRunning}
            onClick={() => void run(signOutEverywhere, signOutEverywhereOutcome)}
          >
            Sign out everywhere
          </button>
          <div className="settings__final">
            <h3>Delete my account</h3>
            <p>
              Deletes your saved progress, your name and your avatar, and signs you out on every
              device. The progress in this browser stays until you reset it. You can’t undo it.
            </p>
            <button
              type="button"
              className="button button--danger"
              disabled={isRunning}
              onClick={() => setIsConfirming(true)}
            >
              Delete my account
            </button>
          </div>
        </section>
      )}
      {isConfirming && (
        <DeleteAccountDialog onKeep={() => setIsConfirming(false)} onDelete={handleDelete} />
      )}
    </>
  );
}
