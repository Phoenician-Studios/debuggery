import { z } from 'zod';
import type { LessonPart } from '../lessons/lesson.ts';
import type { LanguageId } from './languages.ts';

const idSchema = z.string().regex(/^[a-z0-9-]+$/);

/** The settings of a topic: dsa/<id>/topic.json. The list page needs nothing else. */
export const topicSpecSchema = z
  .object({
    id: idSchema,
    kind: z.enum(['structure', 'algorithm']).default('structure'),
    /** Where it comes in the list. */
    order: z.number().int().positive(),
    title: z.string().min(1),
    summary: z.string().min(1),
    minutes: z.number().int().positive(),
    /** Coding problems that use the idea. */
    problems: z.array(idSchema),
    /** What the letters in the costs stand for. */
    sizes: z
      .array(z.object({ letter: z.string().length(1), meaning: z.string().min(1) }))
      .min(1)
      .default([{ letter: 'n', meaning: 'how many items there are' }]),
    /** The ways to build a structure, or to write an algorithm. */
    builds: z.array(z.object({ id: idSchema, title: z.string().min(1) })).min(2),
    costs: z
      .array(
        z.object({
          operation: z.string().min(1),
          /** One for each build, in the same order. */
          costs: z.array(z.string().min(1)),
          why: z.string().min(1),
        }),
      )
      .min(1),
  })
  .refine(({ builds, costs }) => costs.every((row) => row.costs.length === builds.length), {
    message: 'Every operation needs a cost for every build',
  });

export type TopicSpec = z.infer<typeof topicSpecSchema>;

export interface BuildContent {
  id: string;
  notesHtml: string;
  code: Readonly<Record<LanguageId, string>>;
  /** What the example prints. It's the same in every language, and CI makes sure. */
  output: string;
}

/** Everything on a topic's page that isn't in its spec. It's only loaded with the page. */
export interface TopicContent {
  overviewHtml: string;
  builds: readonly BuildContent[];
  languageNotes: Readonly<Record<LanguageId, readonly LessonPart[]>>;
}
