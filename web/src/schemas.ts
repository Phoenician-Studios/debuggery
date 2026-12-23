import { z } from 'zod/mini';

/** Text with at least one character. */
export const filledText = z.string().check(z.minLength(1));
export const positiveInt = z.int().check(z.positive());
/** An id that's also part of an address or a folder's name. */
export const slug = z.string().check(z.regex(/^[a-z0-9-]+$/));
