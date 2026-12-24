import { useState } from 'react';
import { ModalDialog } from '../ModalDialog.tsx';

/** Deletes what the player wrote, once they've confirmed. */
export function StartAgain({ onStartAgain }: { onStartAgain: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <>
      <button type="button" className="text-button" onClick={() => setIsAsking(true)}>
        Start over
      </button>
      {isAsking && (
        <ModalDialog labelledBy="start-again" onClose={() => setIsAsking(false)}>
          <div className="modal__content">
            <h2 id="start-again">Start this interview over?</h2>
            <p>This deletes what you wrote and checked off. You can’t undo it.</p>
            <div className="modal__actions">
              <button type="button" className="button" onClick={() => setIsAsking(false)}>
                Keep my answers
              </button>
              <button
                type="button"
                className="button button--quiet"
                onClick={() => {
                  setIsAsking(false);
                  onStartAgain();
                }}
              >
                Delete and start over
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </>
  );
}
