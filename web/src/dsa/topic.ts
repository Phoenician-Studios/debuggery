import { z } from 'zod/mini';
import type { ColoredLine } from '../code/coloredLine.ts';
import type { TextPart } from '../lessons/lesson.ts';
import type { LanguageId } from '../languages/languages.ts';
import { depths } from '../learn/depth.ts';
import { filledText, positiveInt, slug } from '../schemas.ts';

/** The settings of a topic: dsa/<id>/topic.json. The list page needs nothing else. */
export const topicSpecSchema = z
  .object({
    id: slug,
    kind: z._default(z.enum(['cost', 'structure', 'algorithm']), 'structure'),
    /** Where it comes in the list. */
    order: positiveInt,
    depth: z.enum(depths),
    title: filledText,
    summary: filledText,
    /** Names a reader may look it up by that its title and summary don't use, such as "N+1". */
    terms: z._default(z.array(filledText), []),
    minutes: positiveInt,
    /** Coding problems that use the idea. */
    problems: z.array(slug),
    /** What the letters in the costs stand for. */
    sizes: z._default(
      z
        .array(z.object({ letter: z.string().check(z.length(1)), meaning: filledText }))
        .check(z.minLength(1)),
      [{ letter: 'n', meaning: 'how many items there are' }],
    ),
    /** The ways to build a structure or write an algorithm, or a cost page's examples. */
    builds: z.array(z.object({ id: slug, title: filledText })).check(z.minLength(2)),
    /** A drawing that the page shows after its introduction. */
    chart: z.optional(z.literal('growth')),
    /** Only the pages about costs themselves can do without. */
    costs: z._default(
      z.array(
        z.object({
          operation: filledText,
          /** One for each build, in the same order. */
          costs: z.array(filledText),
          why: filledText,
        }),
      ),
      [],
    ),
  })
  .check(
    z.refine(({ kind, costs }) => kind === 'cost' || costs.length > 0, {
      message: 'A structure or an algorithm needs its costs',
    }),
  )
  .check(
    z.refine(({ builds, costs }) => costs.every((row) => row.costs.length === builds.length), {
      message: 'Every operation needs a cost for every build',
    }),
  );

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
  languageNotes: Readonly<Record<LanguageId, readonly TextPart[]>>;
  /** The interview question at the end of the page and what to say, for topics that have one. */
  explainHtml?: string;
}
