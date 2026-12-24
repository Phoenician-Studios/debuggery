/** How much further in the rest of a wrapped line starts, in characters. */
const wrapIndent = 2;

/**
 * Where the rest of a line continues when it wraps, as a CSS length. It starts further in than the
 * line itself, so it can't be mistaken for a new one and the indentation still shows.
 */
export function hangOf(line: string): string {
  const indent = line.length - line.trimStart().length;
  return `${indent + wrapIndent}ch`;
}
