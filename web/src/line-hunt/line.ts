/**
 * A round has three stages. The player opens Probes and points at the line they think is
 * wrong. Once they find it, they pick a fix, or write one on Levels that run in the browser.
 * Once the fix is right, the Level is solved.
 */
export type RoundStage = 'find-the-line' | 'pick-the-fix' | 'solved';

export interface LineRef {
  file: string;
  line: number;
}

export function isSameLine(a: LineRef, b: LineRef): boolean {
  return a.file === b.file && a.line === b.line;
}

interface Cause {
  fault: LineRef;
  acceptedLines?: readonly LineRef[] | undefined;
}

/** True for the faulty line, and for the lines that belong to the same mistake. */
export function isCause(line: LineRef, { fault, acceptedLines = [] }: Cause): boolean {
  return [fault, ...acceptedLines].some((accepted) => isSameLine(accepted, line));
}
