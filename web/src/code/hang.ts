/** How much further in the rest of a wrapped line starts, in characters. */
const wrapIndent = 2;

/** How far in a line starts, in characters. */
export function indentOf(line: string): number {
  return line.length - line.trimStart().length;
}

/**
 * Where the rest of a line continues when it wraps, as a CSS length. It starts further in than the
 * line itself, so it can't be mistaken for a new one and the indentation still shows.
 */
export function hangOf(line: string): string {
  return `${indentOf(line) + wrapIndent}ch`;
}
