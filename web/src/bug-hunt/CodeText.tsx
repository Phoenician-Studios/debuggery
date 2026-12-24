import { ColoredText } from '../code/ColoredText.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';
import { hangOf } from '../code/hang.ts';

interface CodeTextProps {
  text: string;
  /** The same line in color. Without it, the line is plain. */
  colored?: ColoredLine | undefined;
}

/**
 * One line of code. When it doesn't fit, it wraps, and the rest starts further in than the line
 * itself, so it can't be mistaken for a new one.
 */
export function CodeText({ text, colored }: CodeTextProps) {
  return (
    <span className="code-text" style={{ '--hang': hangOf(text) }}>
      {text ? <ColoredText line={colored ?? [[text, '']]} /> : ' '}
    </span>
  );
}
