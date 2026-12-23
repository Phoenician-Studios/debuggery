import { z } from 'zod/mini';
import { positiveInt } from '../schemas.ts';

const codeErrorSchema = z.object({
  /** Where it is in the code, counted in characters from the start. */
  from: z.int().check(z.nonnegative()),
  to: z.int().check(z.nonnegative()),
  line: positiveInt,
  message: z.string(),
});

export type CodeError = z.infer<typeof codeErrorSchema>;

/** The number says which request an answer belongs to, because a later one may be waiting. */
export interface CheckRequest {
  id: number;
  code: string;
}

export const checkResponseSchema = z.object({
  id: z.number(),
  errors: z.array(codeErrorSchema),
});

export type CheckResponse = z.infer<typeof checkResponseSchema>;
