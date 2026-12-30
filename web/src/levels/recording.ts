import { z } from 'zod/mini';
import { coloredLineSchema } from '../code/coloredLine.ts';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import { patternSchema } from '../patterns/pattern.ts';
import { filledText, positiveInt, slug } from '../schemas.ts';

/** One time the program passed a Probe while it was recorded. */
export const hitSchema = z.object({
  /** Order across all Probes in the run, starting at 1. */
  step: positiveInt,
  value: z.string(),
});

export const probeSchema = z.object({
  id: filledText,
  label: filledText,
  file: filledText,
  /** 1-based line in the displayed file. The Probe shows values just before this line runs. */
  line: positiveInt,
  hits: z.array(hitSchema),
});

/**
 * The same code with its syntax colored. The build adds it (tools/level-colors), so it's never in
 * the file on disk.
 */
const coloredSchema = z.optional(z.array(coloredLineSchema));

export const fixOptionSchema = z.object({
  id: filledText,
  summary: filledText,
  snippet: filledText,
  correct: z.boolean(),
  colored: coloredSchema,
});

/** A Level's code and tests, ready for the Runner, so the player can test a fix they wrote. */
export const levelProjectSchema = z.object({
  /** Source by path, without markers. */
  files: z.record(filledText, z.string()),
  visibleTests: z.array(filledText).check(z.minLength(1)),
  hiddenTests: z.array(filledText).check(z.minLength(1)),
});

const recordingShape = z.object({
  version: z.literal(1),
  id: slug,
  title: filledText,
  language: z.enum(['java', 'javascript', 'typescript', 'python']),
  stack: filledText,
  difficulty: difficultySchema,
  topics: z.array(filledText),
  /** What it trains, the main one first. */
  concepts: z.array(conceptIdSchema).check(z.minLength(1)),
  /** The lessons that explain its cause, by id. Shown once it's solved. */
  lessons: z.array(slug),
  /** Roughly how long it takes. */
  minutes: positiveInt,
  bugReport: filledText,
  files: z
    .array(
      z.object({
        path: filledText,
        lines: z.array(z.string()),
        colored: coloredSchema,
      }),
    )
    .check(z.minLength(1)),
  fault: z.object({ file: filledText, line: positiveInt }),
  /** Lines that count as the bug too, such as the rest of the statement it's in. */
  acceptedLines: z.optional(z.array(z.object({ file: filledText, line: positiveInt }))),
  /** Believable wrong lines that get a reply of their own. */
  leads: z.optional(z.array(z.object({ file: filledText, line: positiveInt, reply: filledText }))),
  probes: z.array(probeSchema).check(z.minLength(1)),
  fixes: z.array(fixOptionSchema).check(z.minLength(2)),
  explanation: filledText,
  bestPractice: filledText,
  /** What people call the bug, or the idea behind it. */
  pattern: z.optional(patternSchema),
  /** Only on JavaScript and TypeScript Levels whose tests run in the browser. */
  project: z.optional(levelProjectSchema),
});

export const recordingSchema = recordingShape.check(
  z.refine((r) => r.fixes.filter((f) => f.correct).length === 1, {
    message: 'Exactly one Fix option must be correct',
  }),
);

export type Hit = z.infer<typeof hitSchema>;
export type Probe = z.infer<typeof probeSchema>;
export type FixOption = z.infer<typeof fixOptionSchema>;
export type Recording = z.infer<typeof recordingSchema>;
export type LevelProject = z.infer<typeof levelProjectSchema>;

/** The parts of a Recording that the map and the lists show. */
export const levelSummarySchema = z.pick(recordingShape, {
  id: true,
  title: true,
  language: true,
  difficulty: true,
  topics: true,
  concepts: true,
  lessons: true,
  minutes: true,
});
export type LevelSummary = z.infer<typeof levelSummarySchema>;

/** What the list of Levels shows on top of the summary. The home page can do without it. */
export const levelReportSchema = z.pick(recordingShape, { id: true, bugReport: true });
export type LevelReport = z.infer<typeof levelReportSchema>;
