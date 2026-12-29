import { z } from 'zod';
import { conceptIdSchema } from '../../web/src/concepts/concepts.ts';
import { acceptedLineSchema, leadSpecSchema } from '../leads.ts';

/** The hand-written part of a Level: levels/<id>/level.json. */
export const levelSpecSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    language: z.enum(['java', 'javascript', 'typescript', 'python']),
    stack: z.string().min(1),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    topics: z.array(z.string().min(1)),
    /** What it trains, the main one first. */
    concepts: z.array(conceptIdSchema).min(1),
    /** The lessons that explain its cause, the best one first. Empty when none does yet. */
    lessons: z.array(z.string().min(1)),
    /** Roughly how long it takes. */
    minutes: z.int().positive(),
    bugReport: z.string().min(1),
    /** Project files shown to the player, relative to the Level's project folder. */
    show: z.array(z.string().min(1)).min(1),
    leads: z.array(leadSpecSchema).optional(),
    /** Code on lines near the faulty one that are part of the same mistake. */
    acceptedLines: z.array(acceptedLineSchema).optional(),
    /** Each fix's files live in fixes/<id>/ and overlay the project. */
    fixes: z
      .array(
        z.object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          summary: z.string().min(1),
          snippet: z.string().min(1),
          correct: z.boolean(),
        }),
      )
      .min(2),
    explanation: z.string().min(1),
    bestPractice: z.string().min(1),
    /** What people call the bug or the idea behind it, if official docs, a textbook or a catalog has a name. */
    pattern: z.object({ name: z.string().min(1), definition: z.string().min(1) }).optional(),
    /**
     * Set to false when the tests need more of Node than the browser's Runner has, such as
     * changing the time zone, or render with React. Players then pick a Fix option instead of writing one.
     */
    runsInBrowser: z.boolean().optional(),
  })
  .refine((s) => s.fixes.filter((f) => f.correct).length === 1, {
    message: 'Exactly one Fix option must be correct',
  })
  .refine((s) => new Set(s.fixes.map((f) => f.id)).size === s.fixes.length, {
    message: 'Fix option ids must be unique',
  });

export type LevelSpec = z.infer<typeof levelSpecSchema>;
