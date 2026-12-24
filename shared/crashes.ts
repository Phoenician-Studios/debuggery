import { z } from 'zod/mini';
import { sitePageSchema } from './sitePage.ts';

export const maxCrashMessageLength = 120;

/** The commit a build came from, or `local` for one made on somebody's own machine. */
export const siteVersionSchema = z.string().check(z.regex(/^([0-9a-f]{12}|local)$/));

/** What a browser sends to `POST /api/crashes` when our own code breaks. */
export const crashSchema = z.object({
  /** The kind of error, such as `TypeError`. */
  name: z.string().check(z.regex(/^[A-Za-z]{1,40}$/)),
  /** What went wrong, after `cleanCrashMessage`. */
  message: z.string().check(z.maxLength(maxCrashMessageLength)),
  /** The built file, line and column, such as `index-iMhuVw8i.js:12:3456`. */
  place: z.string().check(z.maxLength(120), z.regex(/^[\w.-]+\.js:\d+:\d+$/)),
  /** Null on the home page. */
  page: z.nullable(sitePageSchema),
  version: siteVersionSchema,
});

export type Crash = z.infer<typeof crashSchema>;

/**
 * Takes out of an error's message whatever a visitor might have written. Browsers put the text they
 * tripped over in quotes or between slashes, so everything from the first of those to the last goes,
 * and so do addresses and numbers. An apostrophe inside a word, as in "can't", isn't a quote.
 */
export function cleanCrashMessage(message: string): string {
  return message
    .replace(/\S*(:\/\/|@)\S*/g, '…')
    .replace(/(^|[^\p{L}\p{N}])["'`“”‘’/](.*["'`“”‘’/]|.*)/su, '$1…')
    .replace(/\p{N}+/gu, '#')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxCrashMessageLength);
}
