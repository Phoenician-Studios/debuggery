import { useState } from 'react';
import { ModalDialog } from '../ModalDialog.tsx';

/** Takes the plan away, once the player has confirmed. */
export function RemovePlan({ onRemove }: { onRemove: () => void }) {
  const [isAsking, setIsAsking] = useState(false);
  return (
    <>
      <button type="button" className="text-button plan__remove" onClick={() => setIsAsking(true)}>
        Remove the plan
      </button>
      {isAsking && (
        <ModalDialog labelledBy="remove-plan" onClose={() => setIsAsking(false)}>
          <div className="modal__content">
            <h2 id="remove-plan">Remove your plan?</h2>
            <p>
              Everything you’ve read, solved and answered stays. You can make a new plan anytime.
            </p>
            <div className="modal__actions">
              <button type="button" className="button" onClick={() => setIsAsking(false)}>
                Keep the plan
              </button>
              <button
                type="button"
                className="button button--quiet"
                onClick={() => {
                  setIsAsking(false);
                  onRemove();
                }}
              >
                Remove it
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </>
  );
}
