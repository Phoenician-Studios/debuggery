import { z } from 'zod';
import { coloredLineSchema } from '../code/coloredLine.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';

/** One time the program passed a Probe while it was recorded. */
export const hitSchema = z.object({
  /** Order across all Probes in the run, starting at 1. */
  step: z.number().int().positive(),
  value: z.string(),
});

export const probeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  file: z.string().min(1),
  /** 1-based line in the displayed file. The Probe shows values just before this line runs. */
  line: z.number().int().positive(),
  hits: z.array(hitSchema),
});

/**
 * The same code with its syntax colored. The build adds it (tools/level-colors), so it's never in
 * the file on disk.
 */
const coloredSchema = z.array(coloredLineSchema).optional();

export const fixOptionSchema = z.object({
  id: z.string().min(1),
  summary: z.string().min(1),
  snippet: z.string().min(1),
  correct: z.boolean(),
  colored: coloredSchema,
});

/** A Level's code and tests, ready for the Runner, so the player can test a fix they wrote. */
export const levelProjectSchema = z.object({
  /** Source by path, without markers. */
  files: z.record(z.string().min(1), z.string()),
  visibleTests: z.array(z.string().min(1)).min(1),
  hiddenTests: z.array(z.string().min(1)).min(1),
});

const recordingShape = z.object({
  version: z.literal(1),
  id: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  language: z.enum(['java', 'javascript', 'typescript']),
  stack: z.string().min(1),
  difficulty: difficultySchema,
  topics: z.array(z.string().min(1)),
  bugReport: z.string().min(1),
  files: z
    .array(
      z.object({
        path: z.string().min(1),
        lines: z.array(z.string()),
        colored: coloredSchema,
      }),
    )
    .min(1),
  fault: z.object({ file: z.string().min(1), line: z.number().int().positive() }),
  probes: z.array(probeSchema).min(1),
  fixes: z.array(fixOptionSchema).min(2),
  explanation: z.string().min(1),
  bestPractice: z.string().min(1),
  /** Only on JavaScript and TypeScript Levels whose tests run in the browser. */
  project: levelProjectSchema.optional(),
});

export const recordingSchema = recordingShape.refine(
  (r) => r.fixes.filter((f) => f.correct).length === 1,
  {
    message: 'Exactly one Fix option must be correct',
  },
);

export type Hit = z.infer<typeof hitSchema>;
export type Probe = z.infer<typeof probeSchema>;
export type FixOption = z.infer<typeof fixOptionSchema>;
export type Recording = z.infer<typeof recordingSchema>;
export type LevelProject = z.infer<typeof levelProjectSchema>;

/** The parts of a Recording that the map and the lists show. */
export const levelSummarySchema = recordingShape.pick({
  id: true,
  title: true,
  language: true,
  difficulty: true,
  topics: true,
});
export type LevelSummary = z.infer<typeof levelSummarySchema>;
