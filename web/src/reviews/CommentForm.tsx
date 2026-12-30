import { useEffect, useId, useRef, useState } from 'react';
import { commentKinds, type CommentKind } from '../catalog/reviewRecording.ts';
import { kindNames } from './commentKinds.ts';

interface CommentFormProps {
  onAdd: (kind: CommentKind, note: string) => void;
  onCancel: () => void;
}

/** Asks what's wrong with the selected line. Picking a kind adds the comment. */
export function CommentForm({ onAdd, onCancel }: CommentFormProps) {
  const id = useId();
  const [note, setNote] = useState('');
  const formRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
    // A line at the bottom of the screen would open its form out of sight.
    formRef.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  useEffect(() => {
    const cancelOnEscape = ({ key }: KeyboardEvent) => key === 'Escape' && onCancel();
    window.addEventListener('keydown', cancelOnEscape);
    return () => window.removeEventListener('keydown', cancelOnEscape);
  }, [onCancel]);

  return (
    <div ref={formRef} className="comment-form" role="group" aria-labelledby={`${id}-heading`}>
      <label htmlFor={`${id}-note`}>What would you write? (optional)</label>
      <input
        id={`${id}-note`}
        type="text"
        value={note}
        maxLength={300}
        autoComplete="off"
        onChange={(event) => setNote(event.target.value)}
      />
      <h3 id={`${id}-heading`} ref={headingRef} tabIndex={-1}>
        What kind of problem is it?
      </h3>
      <div className="comment-form__kinds">
        {commentKinds.map((kind) => (
          <button key={kind} type="button" onClick={() => onAdd(kind, note.trim())}>
            <strong>{kindNames[kind].name}</strong> <span>{kindNames[kind].about}</span>
          </button>
        ))}
      </div>
      <button type="button" className="button button--quiet" onClick={onCancel}>
        Cancel
      </button>
    </div>
  );
}
