import { useId } from 'react';
import { PartHeading } from '../parts/PartHeading.tsx';

interface NotesProps {
  notes: string;
  onChange: (notes: string) => void;
}

/** One place to think out loud. Writing a guess down makes it easier to test. */
export function Notes({ notes, onChange }: NotesProps) {
  const id = useId();
  return (
    <section className="notes">
      <PartHeading kind="task">
        <label htmlFor={id}>What do you think is going on?</label>
      </PartHeading>
      <textarea
        id={id}
        rows={4}
        value={notes}
        aria-describedby={`${id}-about`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-about`}>Only for you, never scored.</p>
    </section>
  );
}
