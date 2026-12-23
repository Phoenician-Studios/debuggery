import { useRef, useState } from 'react';
import type { Session } from '../account/session.ts';
import { ModalDialog } from '../ModalDialog.tsx';

interface DeleteAccountProps {
  session: Session | null;
  /** Resolves to whether the account is gone. */
  onDelete: () => Promise<boolean>;
}

export function DeleteAccount({ session, onDelete }: DeleteAccountProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [message, setMessage] = useState('');
  const messageRef = useRef<HTMLParagraphElement>(null);

  async function handleDelete() {
    setIsDeleting(true);
    const isDeleted = await onDelete();
    setIsDeleting(false);
    setIsConfirming(false);
    setMessage(
      isDeleted
        ? 'Your account is deleted. The progress in this browser is still here.'
        : 'We couldn’t delete your account. Check your connection and try again.',
    );
    // The dialog gives focus back to the button that opened it as it closes, so wait for that.
    setTimeout(() => messageRef.current?.focus());
  }

  return (
    <>
      <p ref={messageRef} className="privacy__message" role="status" tabIndex={-1}>
        {message}
      </p>
      {session?.player ? (
        <>
          <p>
            This deletes everything listed above and signs you out on every device. You’re signed in
            as <strong>{session.player.username}</strong>.
          </p>
          <button
            type="button"
            className="button button--quiet"
            onClick={() => setIsConfirming(true)}
          >
            Delete my account
          </button>
        </>
      ) : (
        !message && <p>When you’re signed in, there’s a button here that deletes everything.</p>
      )}
      {isConfirming && (
        <ModalDialog labelledBy="delete-heading" onClose={() => setIsConfirming(false)}>
          <div className="modal__content">
            <h2 id="delete-heading">Delete your account?</h2>
            <p>
              This deletes your saved progress and signs you out on every device. You can’t undo it.
              The progress in this browser stays until you reset it.
            </p>
            <div className="modal__actions">
              <button type="button" className="button" onClick={() => setIsConfirming(false)}>
                Keep my account
              </button>
              <button
                type="button"
                className="button button--quiet"
                disabled={isDeleting}
                onClick={() => void handleDelete()}
              >
                Delete
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </>
  );
}
