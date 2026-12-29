import { useEffect, useRef, type ReactNode } from 'react';
import type { LineRef } from './round.ts';
import type { LineSelection } from './useLineSelection.ts';

interface ConfirmLineProps {
  selection: LineSelection;
  onConfirm: (line: LineRef) => void;
  /** What came of the latest move. It stays above the buttons while the next line is picked. */
  reply?: ReactNode;
  /** What else the player can do while no line is selected. */
  aside?: ReactNode;
  /** What to do while no line is selected. */
  children: ReactNode;
}

/**
 * Asks whether the selected line is the problem. It's always there while the player is hunting, so
 * selecting a line moves nothing, and it stays in view under code that's longer than the screen.
 */
export function ConfirmLine({ selection, onConfirm, reply, aside, children }: ConfirmLineProps) {
  const { selected, cancel, reset } = selection;
  const barRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Saves someone on a keyboard from going past every line that's left to get here.
    if (selected?.isByKeyboard) confirmRef.current?.focus({ preventScroll: true });
  }, [selected]);

  useEffect(() => {
    if (!selected) return undefined;
    // On the window, because a click leaves focus on the line and not in here.
    const cancelOnEscape = ({ key }: KeyboardEvent) => key === 'Escape' && cancel();
    window.addEventListener('keydown', cancelOnEscape);
    return () => window.removeEventListener('keydown', cancelOnEscape);
  }, [selected, cancel]);

  return (
    <div ref={barRef} className="confirm-line" role="group" aria-label="Your guess" tabIndex={-1}>
      {reply}
      {selected ? (
        <>
          <button
            ref={confirmRef}
            type="button"
            className="button"
            onClick={() => {
              // This button is about to go, and focus would go with it.
              barRef.current?.focus({ preventScroll: true });
              reset();
              onConfirm({ file: selected.file, line: selected.line });
            }}
          >
            Line {selected.line} is the problem
          </button>
          <button type="button" className="button button--quiet" onClick={cancel}>
            Cancel
          </button>
        </>
      ) : (
        <>
          <p>{children}</p>
          {aside}
        </>
      )}
    </div>
  );
}
