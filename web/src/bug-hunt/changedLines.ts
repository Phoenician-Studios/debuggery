/** The stretch of lines that differs between two versions of a file. */
export interface ChangedLines {
  /** 1-based line in the edited version where the change starts. */
  firstLine: number;
  /** The edited version's lines in that stretch. Empty when lines were only deleted. */
  lines: string[];
}

/**
 * Trims the lines both versions share at the start and the end, leaving what the player
 * changed. Null when nothing did.
 */
export function changedLines(original: string, edited: string): ChangedLines | null {
  const before = original.trimEnd().split('\n');
  const after = edited.trimEnd().split('\n');
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start++;
  if (start === before.length && start === after.length) return null;
  let end = 0;
  while (
    end < before.length - start &&
    end < after.length - start &&
    before[before.length - 1 - end] === after[after.length - 1 - end]
  ) {
    end++;
  }
  return { firstLine: start + 1, lines: after.slice(start, after.length - end) };
}

/** Shifts lines left by the indent they all share, so a snippet starts at the margin. */
export function withoutSharedIndent(lines: readonly string[]): string[] {
  const indents = lines
    .filter((line) => line.trim())
    .map((line) => /^\s*/.exec(line)?.[0].length ?? 0);
  const shared = indents.length > 0 ? Math.min(...indents) : 0;
  return lines.map((line) => line.slice(shared));
}
