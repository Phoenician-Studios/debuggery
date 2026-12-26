import { useEffect, useRef, useState } from 'react';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import { ResetDialog } from '../player-progress/ResetDialog.tsx';

export interface ResetProgressProps {
  store: ClearableStore;
  /** Called once the store is cleared. */
  onReset: () => void;
}

/** Lets the player start over, once they've confirmed. Hidden when there's nothing to reset. */
export default function ResetProgress({ store, onReset }: ResetProgressProps) {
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
  if (!readPlayerProgress(store).hasSomethingToReset) return null;

  return (
    <div className="star-index__reset">
      <button type="button" className="text-button" onClick={() => setStep('confirming')}>
        Reset my progress
      </button>
      {step === 'confirming' && (
        <ResetDialog
          store={store}
          onKeep={() => setStep('idle')}
          onReset={() => {
            onReset();
            setStep('done');
          }}
        />
      )}
    </div>
  );
}
