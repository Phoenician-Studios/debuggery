import type { ColoredLine } from '../code/coloredLine.ts';

const textOf = (line: ColoredLine) => line.map(([text]) => text).join('');

/** Cuts a Java file after its imports. Without any, all of it is code. */
export function splitImports(lines: readonly ColoredLine[]) {
  const end = lines.findLastIndex((line) => textOf(line).startsWith('import ')) + 1;
  const emptyLines = end > 0 && lines[end]?.length === 0 ? 1 : 0;
  const imports = lines.slice(0, end);
  return {
    imports,
    importCount: imports.filter((line) => textOf(line) !== '').length,
    code: lines.slice(end + emptyLines),
    linesBeforeCode: end + emptyLines,
  };
}
