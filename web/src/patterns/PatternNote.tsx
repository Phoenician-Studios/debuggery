import type { Pattern } from './pattern.ts';

interface PatternNoteProps {
  /** What kind of name it is, such as "Kind of bug". */
  label: string;
  pattern: Pattern;
}

/** The name to remember for what the player just worked on, and what it means. */
export function PatternNote({ label, pattern }: PatternNoteProps) {
  return (
    <p className="pattern-note">
      <strong>
        {label}: {pattern.name}.
      </strong>{' '}
      {pattern.definition}
    </p>
  );
}
