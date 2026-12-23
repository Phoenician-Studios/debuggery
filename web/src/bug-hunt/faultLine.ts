import type { ColoredLine } from '../code/coloredLine.ts';
import type { Recording } from '../levels/recording.ts';

type CodeWithFault = Pick<Recording, 'files' | 'fault'>;

/** The code on the faulty line, without its indentation. */
export function faultLine({ files, fault }: CodeWithFault): string {
  const file = files.find(({ path }) => path === fault.file);
  return file?.lines[fault.line - 1]?.trim() ?? '';
}

/** The same code in color, if the build added colors. */
export function coloredFaultLine({ files, fault }: CodeWithFault): ColoredLine | undefined {
  const file = files.find(({ path }) => path === fault.file);
  const [indentation, ...code] = file?.colored?.[fault.line - 1] ?? [];
  if (!indentation) return undefined;
  const [text, className] = indentation;
  return text.trim() === '' ? code : [[text.trimStart(), className], ...code];
}
