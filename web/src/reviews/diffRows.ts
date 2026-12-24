export interface DiffRow {
  /** Its place in the file's diff, counted from 1. Comments refer to it. */
  line: number;
  kind: 'same' | 'added' | 'removed';
  text: string;
  /** Its line number in the file: the new one, or the old one if the line was removed. */
  number: number;
}

/** A stretch of a diff to show, or one of unchanged lines to fold away. */
export interface DiffStretch {
  rows: readonly DiffRow[];
  isFolded: boolean;
}

const kinds: Record<string, DiffRow['kind']> = { '+': 'added', '-': 'removed' };

/** Reads a diff that has the whole file in it. */
export function readRows(lines: readonly string[]): DiffRow[] {
  const next = { old: 1, new: 1 };
  return lines.map((text, index) => {
    const kind = kinds[text.charAt(0)] ?? 'same';
    const number = kind === 'removed' ? next.old : next.new;
    if (kind !== 'added') next.old += 1;
    if (kind !== 'removed') next.new += 1;
    return { line: index + 1, kind, text: text.slice(1), number };
  });
}

/** Unchanged lines to keep on each side of a change, enough to see the function it's in. */
const context = 6;
/** Folding fewer lines than this saves no room. */
const fewestToFold = 4;

/** Cuts a diff where its long unchanged stretches start and end. Lines in `keep` always show. */
export function foldUnchanged(
  rows: readonly DiffRow[],
  keep: readonly number[] = [],
): DiffStretch[] {
  const anchors = rows.filter(({ kind, line }) => kind !== 'same' || keep.includes(line));
  const isNear = ({ line }: DiffRow) =>
    anchors.some((anchor) => Math.abs(anchor.line - line) <= context);
  const stretches: { rows: DiffRow[]; isFolded: boolean }[] = [];
  for (const row of rows) {
    const isFolded = !isNear(row);
    const current = stretches.at(-1);
    if (current?.isFolded === isFolded) current.rows.push(row);
    else stretches.push({ rows: [row], isFolded });
  }
  return stretches.map((stretch) => ({
    ...stretch,
    isFolded: stretch.isFolded && stretch.rows.length >= fewestToFold,
  }));
}
