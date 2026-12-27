import { ModalDialog } from '../ModalDialog.tsx';

interface DeleteAccountDialogProps {
  onKeep: () => void;
  onDelete: () => void;
}

/** Asks whether the player is sure, and says what goes and what stays. */
export function DeleteAccountDialog({ onKeep, onDelete }: DeleteAccountDialogProps) {
  return (
    <ModalDialog labelledBy="delete-heading" onClose={onKeep}>
      <div className="modal__content">
        <h2 id="delete-heading">Delete your account?</h2>
        <p>
          This deletes your saved progress, your name and your avatar, and signs you out on every
          device. You can’t undo it. The progress in this browser stays until you reset it.
        </p>
        <div className="modal__actions">
          <button type="button" className="button" onClick={onKeep}>
            Keep my account
          </button>
          <button type="button" className="button button--danger" onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
