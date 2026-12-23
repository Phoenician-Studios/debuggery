/** How much further in the rest of a wrapped line starts, in characters. */
const wrapIndent = 2;

/**
 * One line of code. When it doesn't fit, it wraps, and the rest starts further in than the line
 * itself, so it can't be mistaken for a new one.
 */
export function CodeText({ text }: { text: string }) {
  const indent = text.length - text.trimStart().length;
  return (
    <span className="code-text" style={{ '--hang': `${indent + wrapIndent}ch` }}>
      {text || ' '}
    </span>
  );
}
