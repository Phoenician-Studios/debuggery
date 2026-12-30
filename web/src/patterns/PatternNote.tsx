import type { Pattern } from './pattern.ts';

interface PatternNoteProps {
  /** What the name is shown as: "Pattern" after a Problem, "Term to know" after a Level. */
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
