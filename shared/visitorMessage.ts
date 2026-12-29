import { z } from 'zod/mini';

export const maxMessageLength = 2000;

/** What somebody wrote to us, in the feedback form or the support form. */
export const visitorMessageSchema = z.string().check(
  z.trim(),
  z.maxLength(maxMessageLength),
  // At least one character that a person can see.
  z.regex(/[^\s\p{Cc}]/u),
);
