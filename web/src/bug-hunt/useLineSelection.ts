import { useRef, useState } from 'react';
import { isSameLine, type LineRef } from './round.ts';

export interface SelectedLine extends LineRef {
  /** Whether it was selected without a mouse or a finger. */
  isByKeyboard: boolean;
}

export interface LineSelection {
  selected: SelectedLine | null;
  /** Selects a line, or lets go of it when it already was. */
  toggle: (line: SelectedLine, button: HTMLButtonElement) => void;
  /** Lets go of the line, and puts focus back on it. */
  cancel: () => void;
  /** Lets go of the line once it's been used. */
  reset: () => void;
}

/** The line the player has in mind. It counts for nothing until they say it's the problem. */
export function useLineSelection(onSelect?: () => void): LineSelection {
  const [selected, setSelected] = useState<SelectedLine | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  return {
    selected,
    toggle: (line, button) => {
      buttonRef.current = button;
      if (selected && isSameLine(selected, line)) {
        setSelected(null);
        return;
      }
      setSelected(line);
      onSelect?.();
    },
    cancel: () => {
      setSelected(null);
      buttonRef.current?.focus();
    },
    reset: () => setSelected(null),
  };
}
