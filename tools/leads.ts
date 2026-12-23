import { z } from 'zod';

/** A believable wrong line. `line` is the code on it, which has to appear once in the file. */
export const leadSpecSchema = z.object({
  file: z.string().min(1),
  line: z.string().min(1),
  reply: z.string().min(1),
});

type LeadSpec = z.infer<typeof leadSpecSchema>;

export class LeadError extends Error {}

interface ShownCode {
  files: readonly { path: string; lines: readonly string[] }[];
  fault: { file: string; line: number };
}

/** Finds the line a lead is about, so moving code around can't leave its reply on another one. */
export function locateLead({ file, line, reply }: LeadSpec, { files, fault }: ShownCode) {
  const lines = files.find(({ path }) => path === file)?.lines ?? [];
  const matches = lines.flatMap((text, index) => (text.trim() === line ? [index + 1] : []));
  const [match] = matches;
  if (!match || matches.length > 1) {
    throw new LeadError(
      `${file} should have this line once, but has it ${matches.length} times: ${line}`,
    );
  }
  if (file === fault.file && match === fault.line) {
    throw new LeadError(`${file}: a lead can't be the faulty line: ${line}`);
  }
  return { file, line: match, reply };
}
