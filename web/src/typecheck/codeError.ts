import { z } from 'zod';

const codeErrorSchema = z.object({
  /** Where it is in the code, counted in characters from the start. */
  from: z.number().int().nonnegative(),
  to: z.number().int().nonnegative(),
  line: z.number().int().positive(),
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
