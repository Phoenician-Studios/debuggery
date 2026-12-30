import { z } from 'zod/mini';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { trackIdSchema } from '../subjects/trackIds.ts';
import { filledText, positiveInt, slug } from '../schemas.ts';

/** The settings of a lesson: lessons/<id>/lesson.json. */
export const lessonSpecSchema = z.object({
  id: slug,
  track: trackIdSchema,
  /** The text it shares with the same lesson in other languages: lessons/shared/<sharedText>.md. */
  sharedText: z.optional(slug),
  /** Whether each example is in TypeScript, Java and Python, with one text for all three. */
  inEveryLanguage: z.optional(z.boolean()),
  /** Where it comes in its track. Later lessons may lean on earlier ones. */
  order: positiveInt,
  /** The stage of the track it belongs to. */
  stage: filledText,
  /** Lessons whose ideas this one uses, by id. */
  buildsOn: z._default(z.array(filledText), []),
  /** Which of the five design steps it helps with most, counted from 1. System design only. */
  designStep: z.optional(z.int().check(z.gte(1), z.lte(5))),
  title: filledText,
  summary: filledText,
  /** Names a reader may look it up by that its title and summary don't use, such as "N+1". */
  terms: z.array(filledText).check(z.minLength(1)),
  minutes: positiveInt,
  concepts: z.array(conceptIdSchema).check(z.minLength(1)),
});

export type LessonSpec = z.infer<typeof lessonSpecSchema>;
