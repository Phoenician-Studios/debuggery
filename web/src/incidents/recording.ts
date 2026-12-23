import { z } from 'zod';
import { coloredLineSchema } from '../code/coloredLine.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';

const idSchema = z.string().regex(/^[a-z0-9-]+$/);
const text = z.string().min(1);
/** A moment in the story, in UTC. The screen shows it as it is, whatever the player's time zone. */
const momentSchema = z.iso.datetime();
/** The build adds colors (tools/incident-colors), so they're never in the committed files. */
const coloredSchema = z.array(coloredLineSchema).optional();

const lineRefSchema = z.object({ file: text, line: z.number().int().positive() });

const diffSchema = z.object({
  path: text,
  /** Lines of a unified diff, each starting with a space, +, - or @@. */
  lines: z.array(z.string()).min(1),
});

const logLineSchema = z.object({
  at: momentSchema,
  level: z.enum(['info', 'warn', 'error']),
  message: text,
  fields: z.record(z.string(), z.union([z.string(), z.number()])),
});

const tableSchema = z.object({
  name: text,
  columns: z.array(text).min(1),
  rows: z.array(z.array(z.union([z.string(), z.number(), z.null()]))),
});

/** What a run of the real code leaves behind. */
export const evidenceSchema = z.object({
  logs: z.array(logLineSchema).min(1),
  tables: z.array(tableSchema).min(1),
});

/** The parts of an incident that are written by hand and shown as they are. */
export const incidentTextShape = z.object({
  id: idSchema,
  title: text,
  stack: text,
  difficulty: difficultySchema,
  topics: z.array(text),
  /** Roughly how long it takes. */
  minutes: z.number().int().positive(),
  alert: z.object({ from: text, at: momentSchema, message: text }),
  /** Opened one at a time, from where to look to what's wrong. */
  hints: z.array(text).min(1),
  fixes: z
    .array(
      z.object({
        id: idSchema,
        summary: text,
        snippet: text,
        correct: z.boolean(),
        /** What would happen with this fix, shown once it's picked. */
        result: text,
        colored: coloredSchema,
      }),
    )
    .min(2),
  /** Ways to stop it happening again. Several can be worth doing, so each has its trade-off. */
  preventions: z
    .array(
      z.object({
        id: idSchema,
        summary: text,
        worth: z.enum(['best', 'helps', 'weak']),
        tradeoff: text,
      }),
    )
    .min(2),
  explanation: text,
  bestPractice: text,
  timeline: z.array(z.object({ at: momentSchema, text })).min(1),
  /** Lessons to read afterwards. */
  lessons: z.array(idSchema),
});

const recordingShape = incidentTextShape.extend({
  version: z.literal(1),
  files: z
    .array(z.object({ path: text, lines: z.array(z.string()), colored: coloredSchema }))
    .min(1),
  /** The line with the cause. */
  fault: lineRefSchema,
  /** Believable wrong lines that get a reply of their own. */
  leads: z.array(lineRefSchema.extend({ reply: text })),
  ...evidenceSchema.shape,
  tables: z.array(tableSchema.extend({ about: text })).min(1),
  deploys: z.array(
    z.object({
      id: text,
      title: text,
      author: text,
      at: momentSchema,
      changes: z.array(diffSchema).min(1),
    }),
  ),
  /** The correct fix as a diff. */
  fixDiff: z.array(diffSchema).min(1),
});

export const incidentRecordingSchema = recordingShape;

export type IncidentRecording = z.infer<typeof incidentRecordingSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type LogLine = IncidentRecording['logs'][number];
export type EvidenceTable = IncidentRecording['tables'][number];
export type Deploy = IncidentRecording['deploys'][number];
export type FileDiff = z.infer<typeof diffSchema>;
export type Prevention = IncidentRecording['preventions'][number];

/** What lists and the map show without downloading the rest. */
export const incidentSummarySchema = recordingShape.pick({
  id: true,
  title: true,
  difficulty: true,
  topics: true,
  minutes: true,
});
export type IncidentSummary = z.infer<typeof incidentSummarySchema>;
