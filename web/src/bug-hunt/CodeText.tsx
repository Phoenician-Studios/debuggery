import { ColoredText } from '../code/ColoredText.tsx';
import type { ColoredLine } from '../code/coloredLine.ts';

/** How much further in the rest of a wrapped line starts, in characters. */
const wrapIndent = 2;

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
  const indent = text.length - text.trimStart().length;
  return (
    <span className="code-text" style={{ '--hang': `${indent + wrapIndent}ch` }}>
      {text ? <ColoredText line={colored ?? [[text, '']]} /> : ' '}
    </span>
  );
}
