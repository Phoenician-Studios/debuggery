import type { ClearableStore } from '../bug-hunt/progress.ts';
import { ModalDialog } from '../ModalDialog.tsx';
import { resetPlayerProgress } from './resetPlayerProgress.ts';

interface ResetDialogProps {
  store: ClearableStore;
  onKeep: () => void;
  /** Called once the store is cleared. */
  onReset: () => void;
}

/** Says what a reset deletes, and does it once the player confirms. */
export function ResetDialog({ store, onKeep, onReset }: ResetDialogProps) {
  function handleReset() {
    resetPlayerProgress(store);
    onReset();
  }

  return (
    <ModalDialog labelledBy="reset-heading" onClose={onKeep}>
      <div className="modal__content">
        <h2 id="reset-heading">Reset your progress?</h2>
        <p>
          This deletes your scores, the code you wrote for problems, your code reviews, lab runs,
          incident notes, interview plan and answers. It marks every problem as unsolved and every
          lesson as unread. If you’re signed in, it clears your account too. You can’t undo it.
        </p>
        <div className="modal__actions">
          <button type="button" className="button" onClick={onKeep}>
            Keep my progress
          </button>
          <button type="button" className="button button--danger" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
