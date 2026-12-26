import { useEffect, useRef, useState } from 'react';
import { ModalDialog } from '../ModalDialog.tsx';

interface ResetProgressProps {
  hasProgress: boolean;
  onReset: () => void;
}

/** Lets the player start over, once they've confirmed. Hidden when there's nothing to reset. */
export function ResetProgress({ hasProgress, onReset }: ResetProgressProps) {
  const [step, setStep] = useState<'idle' | 'confirming' | 'done'>('idle');
  const doneRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // The button that had focus is gone by now, so the message takes it.
    if (step === 'done') doneRef.current?.focus();
  }, [step]);

  if (step === 'done') {
    return (
      <p ref={doneRef} className="star-index__reset" role="status" tabIndex={-1}>
        Your progress is reset.
      </p>
    );
  }
  if (!hasProgress) return null;

  return (
    <div className="star-index__reset">
      <button type="button" className="text-button" onClick={() => setStep('confirming')}>
        Reset my progress
      </button>
      {step === 'confirming' && (
        <ModalDialog labelledBy="reset-heading" onClose={() => setStep('idle')}>
          <div className="modal__content">
            <h2 id="reset-heading">Reset your progress?</h2>
            <p>
              This deletes your scores, the code you wrote for problems, your code reviews, lab
              runs, incident notes, interview plan and answers. It marks every problem as unsolved
              and every lesson as unread. If you’re signed in, it clears your account too. You can’t
              undo it.
            </p>
            <div className="modal__actions">
              <button type="button" className="button" onClick={() => setStep('idle')}>
                Keep my progress
              </button>
              <button
                type="button"
                className="button button--quiet"
                onClick={() => {
                  onReset();
                  setStep('done');
                }}
              >
                Reset
              </button>
            </div>
          </div>
        </ModalDialog>
      )}
    </div>
  );
}
