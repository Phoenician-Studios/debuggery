import { z } from 'zod/mini';

/**
 * One line of code, cut where its color changes. Each piece is its text and the class that
 * colors it, or an empty string when it has no color of its own.
 */
export const coloredLineSchema = z.array(z.tuple([z.string(), z.string()]));
export type ColoredLine = z.infer<typeof coloredLineSchema>;
