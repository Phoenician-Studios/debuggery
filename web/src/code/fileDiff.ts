import { z } from 'zod/mini';
import { filledText } from '../schemas.ts';

export const fileDiffSchema = z.object({
  path: filledText,
  /** Lines of a unified diff, each starting with a space, +, - or @@. */
  lines: z.array(z.string()).check(z.minLength(1)),
});

export type FileDiff = z.infer<typeof fileDiffSchema>;
