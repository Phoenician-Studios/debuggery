import { z } from 'zod';
import type { ColoredLine } from '../code/coloredLine.ts';
import type { LessonPart } from '../lessons/lesson.ts';
import type { LanguageId } from './languages.ts';

const idSchema = z.string().regex(/^[a-z0-9-]+$/);

/** The settings of a topic: dsa/<id>/topic.json. The list page needs nothing else. */
export const topicSpecSchema = z
  .object({
    id: idSchema,
    kind: z.enum(['cost', 'structure', 'algorithm']).default('structure'),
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
    /** The ways to build a structure or write an algorithm, or a cost page's examples. */
    builds: z.array(z.object({ id: idSchema, title: z.string().min(1) })).min(2),
    /** A drawing that the page shows after its introduction. */
    chart: z.literal('growth').optional(),
    /** Only the pages about costs themselves can do without. */
    costs: z
      .array(
        z.object({
          operation: z.string().min(1),
          /** One for each build, in the same order. */
          costs: z.array(z.string().min(1)),
          why: z.string().min(1),
        }),
      )
      .default([]),
  })
  .refine(({ kind, costs }) => kind === 'cost' || costs.length > 0, {
    message: 'A structure or an algorithm needs its costs',
  })
  .refine(({ builds, costs }) => costs.every((row) => row.costs.length === builds.length), {
    message: 'Every operation needs a cost for every build',
  });

export type TopicSpec = z.infer<typeof topicSpecSchema>;
export type TopicKind = TopicSpec['kind'];

export interface BuildContent {
  id: string;
  notesHtml: string;
  code: Readonly<Record<LanguageId, string>>;
  /** The same code, colored by the build. */
  colored: Readonly<Record<LanguageId, readonly ColoredLine[]>>;
  /** What the example prints. It's the same in every language, and CI makes sure. */
  output: string;
}

/** Everything on a topic's page that isn't in its spec. It's only loaded with the page. */
export interface TopicContent {
  overviewHtml: string;
  builds: readonly BuildContent[];
  languageNotes: Readonly<Record<LanguageId, readonly LessonPart[]>>;
}
