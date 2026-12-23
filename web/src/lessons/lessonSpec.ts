import { z } from 'zod';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { trackIdSchema } from './tracks.ts';

/** The settings of a lesson: lessons/<id>/lesson.json. */
export const lessonSpecSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  track: trackIdSchema,
  /** Where it comes in its track. Later lessons may lean on earlier ones. */
  order: z.number().int().positive(),
  /** The stage of the track it belongs to, for a track that has stages. */
  stage: z.string().min(1).optional(),
  /** Lessons whose ideas this one uses, by id. */
  buildsOn: z.array(z.string().min(1)).default([]),
  title: z.string().min(1),
  summary: z.string().min(1),
  minutes: z.number().int().positive(),
  concepts: z.array(conceptIdSchema).min(1),
});

export type LessonSpec = z.infer<typeof lessonSpecSchema>;
