import type { FileDiff } from '../code/fileDiff.ts';
import type { SourceFile } from './lesson.ts';

/** The lines that start with one of these signs, without the sign. */
const linesWith = (signs: string, lines: readonly string[]) =>
  lines
    .filter((line) => signs.includes(line.charAt(0)))
    .map((line) => line.slice(1))
    .join('\n');

/** The parts of a diff between its `@@` lines, which stand for the lines it leaves out. */
function partsOf(lines: readonly string[]): string[][] {
  const parts: string[][] = [[]];
  for (const line of lines) {
    if (line.startsWith('@@')) parts.push([]);
    else parts.at(-1)?.push(line);
  }
  return parts;
}

/** Makes the change a diff shows. Each part of it has to fit exactly one place in the file. */
export function changeFile(files: readonly SourceFile[], diff: FileDiff): SourceFile[] {
  const changePart = (code: string, lines: readonly string[]) => {
    const before = linesWith(' -', lines);
    const after = linesWith(' +', lines);
    if (before === '' || before === after || code.split(before).length !== 2) {
      throw new Error(`This change doesn't fit one place in ${diff.path}:\n${lines.join('\n')}`);
    }
    return code.replace(before, () => after);
  };
  const file = files.find(({ name }) => name === diff.path);
  const code = partsOf(diff.lines).reduce(changePart, file?.code ?? '');
  return files.map((other) => (other === file ? { ...other, code } : other));
}
