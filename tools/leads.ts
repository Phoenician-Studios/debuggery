import { z } from 'zod';

/** A believable wrong line. `line` is the code on it, which has to appear once in the file. */
export const leadSpecSchema = z.object({
  file: z.string().min(1),
  line: z.string().min(1),
  reply: z.string().min(1),
});

/**
 * A line that counts as the cause too. It's named by its code, in the faulty line's file unless it
 * says another one.
 */
export const acceptedLineSchema = z.union([
  z.string().min(1),
  z.object({ file: z.string().min(1), line: z.string().min(1) }),
]);

type AcceptedLineSpec = z.infer<typeof acceptedLineSchema>;
type LeadSpec = z.infer<typeof leadSpecSchema>;

export class LeadError extends Error {}

interface LineRef {
  file: string;
  line: number;
}

interface ShownCode {
  files: readonly { path: string; lines: readonly string[] }[];
  fault: LineRef;
  acceptedLines?: readonly LineRef[] | undefined;
}

function linesWith(code: string, file: string, { files }: ShownCode): number[] {
  const lines = files.find(({ path }) => path === file)?.lines ?? [];
  return lines.flatMap((text, index) => (text.trim() === code ? [index + 1] : []));
}

function onlyLineWith(code: string, file: string, shown: ShownCode): number {
  const matches = linesWith(code, file, shown);
  const [match] = matches;
  if (!match || matches.length > 1) {
    throw new LeadError(
      `${file} should have this line once, but has it ${matches.length} times: ${code}`,
    );
  }
  return match;
}

/** Finds the line a lead is about, so moving code around can't leave its reply on another one. */
export function locateLead({ file, line, reply }: LeadSpec, shown: ShownCode) {
  const match = onlyLineWith(line, file, shown);
  const { fault, acceptedLines = [] } = shown;
  if ([fault, ...acceptedLines].some((cause) => cause.file === file && cause.line === match)) {
    throw new LeadError(`${file}: a lead can't be the faulty line: ${line}`);
  }
  return { file, line: match, reply };
}

/**
 * Finds a line that counts as the cause besides the faulty one. Two statements can share a line of
 * code, such as the start of a query, so it's the one closest to the faulty line. In another file
 * nothing is close, so the line has to be there once.
 */
export function locateAcceptedLine(spec: AcceptedLineSpec, shown: ShownCode): LineRef {
  const { file, line: faultLine } = shown.fault;
  if (typeof spec !== 'string' && spec.file !== file) {
    return { file: spec.file, line: onlyLineWith(spec.line, spec.file, shown) };
  }
  const code = typeof spec === 'string' ? spec : spec.line;
  const [closest] = linesWith(code, file, shown)
    .filter((line) => line !== faultLine)
    .toSorted((a, b) => Math.abs(a - faultLine) - Math.abs(b - faultLine));
  if (!closest) throw new LeadError(`${file} should have this line: ${code}`);
  return { file, line: closest };
}
