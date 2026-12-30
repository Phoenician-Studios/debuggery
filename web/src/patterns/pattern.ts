import { z } from 'zod/mini';
import { filledText } from '../schemas.ts';

/**
 * What people call the idea behind a Problem, or the bug in a Level or the idea behind it. Only for
 * names found in official docs, a textbook or a catalog such as CWE. It gives the answer away, so
 * it's shown once the player is done.
 */
export const patternSchema = z.object({
  name: filledText,
  /** One sentence. */
  definition: filledText,
});

export type Pattern = z.infer<typeof patternSchema>;
