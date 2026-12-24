import { useId } from 'react';

interface NotesProps {
  notes: string;
  onChange: (notes: string) => void;
}

/** One place to think out loud. Writing a guess down makes it easier to test. */
export function Notes({ notes, onChange }: NotesProps) {
  const id = useId();
  return (
    <section className="notes">
      <h2>
        <label htmlFor={id}>What do you think is going on?</label>
      </h2>
      <textarea
        id={id}
        rows={4}
        value={notes}
        aria-describedby={`${id}-about`}
        onChange={(event) => onChange(event.target.value)}
      />
      <p id={`${id}-about`}>
        Only for you, and never scored. At the end you’ll see it next to what really happened.
      </p>
    </section>
  );
}
