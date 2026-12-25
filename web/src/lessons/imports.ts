import type { ColoredLine } from '../code/coloredLine.ts';

const textOf = (line: ColoredLine) => line.map(([text]) => text).join('');
const startsImport = (line: ColoredLine) => textOf(line).startsWith('import ');

/** Up to this many lines, imports are left in the code, where they say what comes from which file. */
const shortest = 4;

/** Cuts a file after its imports when they're long enough to be in the way. */
export function splitImports(lines: readonly ColoredLine[]) {
  const last = lines[0] && startsImport(lines[0]) ? lines.findLastIndex(startsImport) : -1;
  const isEnd = (line: ColoredLine, index: number) => index >= last && textOf(line).endsWith(';');
  const end = last < 0 ? 0 : lines.findIndex(isEnd) + 1;
  if (end < shortest) return { imports: [], importCount: 0, code: lines, linesBeforeCode: 0 };
  const emptyLines = lines[end]?.length === 0 ? 1 : 0;
  const imports = lines.slice(0, end);
  return {
    imports,
    importCount: imports.filter(startsImport).length,
    code: lines.slice(end + emptyLines),
    linesBeforeCode: end + emptyLines,
  };
}
