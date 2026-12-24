import { z } from 'zod/mini';
import { coloredLineSchema } from '../code/coloredLine.ts';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import { filledText, positiveInt, slug } from '../schemas.ts';

/** A moment in the story, in UTC. The screen shows it as it is, whatever the player's time zone. */
const momentSchema = z.iso.datetime();
/** The build adds colors (tools/incident-colors), so they're never in the committed files. */
const coloredSchema = z.optional(z.array(coloredLineSchema));

const lineRefSchema = z.object({ file: filledText, line: positiveInt });

const diffSchema = z.object({
  path: filledText,
  /** Lines of a unified diff, each starting with a space, +, - or @@. */
  lines: z.array(z.string()).check(z.minLength(1)),
});

const logLineSchema = z.object({
  at: momentSchema,
  level: z.enum(['info', 'warn', 'error']),
  message: filledText,
  fields: z.record(z.string(), z.union([z.string(), z.number()])),
});

const tableSchema = z.object({
  name: filledText,
  columns: z.array(filledText).check(z.minLength(1)),
  rows: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
});

/** How PostgreSQL ran a query, in its own words. */
const planSchema = z.object({ name: filledText, query: filledText, text: filledText });

/** What a run of the real code leaves behind. */
export const evidenceSchema = z.object({
  logs: z.array(logLineSchema).check(z.minLength(1)),
  tables: z.array(tableSchema).check(z.minLength(1)),
  plans: z.optional(z.array(planSchema).check(z.minLength(1))),
});

const fixSchema = z.object({
  id: slug,
  summary: filledText,
  snippet: filledText,
  correct: z.boolean(),
  /** What would happen with this fix, shown once it's picked. */
  result: filledText,
  colored: coloredSchema,
});

/** The parts of an incident that are written by hand and shown as they are. */
export const incidentTextShape = z.object({
  id: slug,
  title: filledText,
  stack: filledText,
  difficulty: difficultySchema,
  /** Shown in the debrief only, because they can give the cause away. */
  topics: z.array(filledText).check(z.minLength(1)),
  /** What it trains, the main one first. */
  concepts: z.array(conceptIdSchema).check(z.minLength(1)),
  /** Roughly how long it takes. */
  minutes: positiveInt,
  alert: z.object({ from: filledText, at: momentSchema, message: filledText }),
  /** How to read this incident's evidence, for someone who has never looked at any. */
  guide: z.object({
    logs: filledText,
    filterExample: filledText,
    database: filledText,
    /** Only for an incident with query plans. */
    plans: z.optional(filledText),
  }),
  /** Opened one at a time, from where to look to what's wrong. */
  hints: z.array(filledText).check(z.minLength(1)),
  fixes: z.array(fixSchema).check(z.minLength(2)),
  /** Ways to stop it happening again. Several can be worth doing, so each has its trade-off. */
  preventions: z
    .array(
      z.object({
        id: slug,
        summary: filledText,
        worth: z.enum(['best', 'helps', 'weak']),
        tradeoff: filledText,
      }),
    )
    .check(z.minLength(2)),
  /** Who it hurt and how much, in a sentence or two. */
  impact: filledText,
  explanation: filledText,
  bestPractice: filledText,
  timeline: z.array(z.object({ at: momentSchema, text: filledText })).check(z.minLength(1)),
  /** Lessons to read afterwards. */
  lessons: z.array(slug),
});

const fixTestSchema = z.object({ name: filledText, passed: z.boolean() });

const recordingShape = z.extend(incidentTextShape, {
  version: z.literal(1),
  fixes: z
    .array(
      z.extend(fixSchema, {
        /** What the Hidden tests said about this fix, failed ones first. */
        tests: z.array(fixTestSchema).check(z.minLength(1)),
      }),
    )
    .check(z.minLength(2)),
  files: z
    .array(z.object({ path: filledText, lines: z.array(z.string()), colored: coloredSchema }))
    .check(z.minLength(1)),
  /** The line with the cause. */
  fault: lineRefSchema,
  /** Lines that count as the cause too, such as the rest of the statement it's in. */
  acceptedLines: z.optional(z.array(lineRefSchema)),
  /** Believable wrong lines that get a reply of their own. */
  leads: z.array(z.extend(lineRefSchema, { reply: filledText })),
  ...evidenceSchema.shape,
  tables: z.array(z.extend(tableSchema, { about: filledText })).check(z.minLength(1)),
  plans: z.optional(z.array(z.extend(planSchema, { about: filledText })).check(z.minLength(1))),
  deploys: z.array(
    z.object({
      id: filledText,
      title: filledText,
      author: filledText,
      at: momentSchema,
      changes: z.array(diffSchema).check(z.minLength(1)),
    }),
  ),
  /** The correct fix as a diff. */
  fixDiff: z.array(diffSchema).check(z.minLength(1)),
});

export const incidentRecordingSchema = recordingShape;

export type IncidentRecording = z.infer<typeof incidentRecordingSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type EvidenceGuide = IncidentRecording['guide'];
export type FixTest = z.infer<typeof fixTestSchema>;
export type LogLine = IncidentRecording['logs'][number];
export type EvidenceTable = IncidentRecording['tables'][number];
export type QueryPlan = NonNullable<IncidentRecording['plans']>[number];
export type Deploy = IncidentRecording['deploys'][number];
export type FileDiff = z.infer<typeof diffSchema>;
export type Prevention = IncidentRecording['preventions'][number];

/** What lists and the map show without downloading the rest. */
export const incidentSummarySchema = z.pick(recordingShape, {
  id: true,
  title: true,
  difficulty: true,
  concepts: true,
  minutes: true,
  alert: true,
});
export type IncidentSummary = z.infer<typeof incidentSummarySchema>;
