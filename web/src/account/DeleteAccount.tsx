import { useState } from 'react';
import { ModalDialog } from '../ModalDialog.tsx';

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
        <ModalDialog labelledBy="delete-heading" onClose={() => setIsConfirming(false)}>
          <div className="modal__content">
            <h2 id="delete-heading">Delete your account?</h2>
            <p>
              This deletes your saved progress, your name and your avatar, and signs you out on
              every device. You can’t undo it. The progress in this browser stays until you reset
              it.
            </p>
            <div className="modal__actions">
              <button type="button" className="button" onClick={() => setIsConfirming(false)}>
                Keep my account
              </button>
              <button type="button" className="button button--quiet" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </section>
  );
}
