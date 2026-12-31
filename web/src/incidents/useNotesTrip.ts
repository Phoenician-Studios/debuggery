import { useRef } from 'react';

/**
 * On a phone, the notes, the pins and the hints are screens below the evidence. This leads to them,
 * and back to where the player was reading.
 */
export function useNotesTrip() {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const notesRef = useRef<HTMLHeadingElement>(null);
  const evidenceRef = useRef<HTMLHeadingElement>(null);
  /** How far the page was scrolled, until the player is back there. */
  const leftAt = useRef<number | null>(null);

  function goToNotes() {
    leftAt.current = window.scrollY;
    notesRef.current?.focus({ preventScroll: true });
    notesRef.current?.scrollIntoView({ block: 'start' });
  }

  function goBack() {
    if (leftAt.current === null) {
      evidenceRef.current?.focus({ preventScroll: true });
      evidenceRef.current?.scrollIntoView({ block: 'start' });
      return;
    }
    window.scrollTo(0, leftAt.current);
    buttonRef.current?.focus({ preventScroll: true });
    leftAt.current = null;
  }

  return { buttonRef, notesRef, evidenceRef, goToNotes, goBack };
}
