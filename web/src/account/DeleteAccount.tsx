import { useState } from 'react';
import { DeleteAccountDialog } from './DeleteAccountDialog.tsx';

interface DeleteAccountProps {
  isDisabled: boolean;
  onDelete: () => void;
}

/** Deletes the account, after asking whether the player is sure. */
export function DeleteAccount({ isDisabled, onDelete }: DeleteAccountProps) {
  const [isConfirming, setIsConfirming] = useState(false);

  function handleDelete() {
    setIsConfirming(false);
    onDelete();
  }

  return (
    <section aria-labelledby="delete-account">
      <h2 id="delete-account">Delete your account</h2>
      <p>
        This deletes your saved progress, your name and your avatar, and signs you out on every
        device.
      </p>
      <button
        type="button"
        className="button button--quiet"
        disabled={isDisabled}
        onClick={() => setIsConfirming(true)}
      >
        Delete my account
      </button>
      {isConfirming && (
        <DeleteAccountDialog onKeep={() => setIsConfirming(false)} onDelete={handleDelete} />
      )}
    </section>
  );
}
