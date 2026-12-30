import { z } from 'zod/mini';
import { coloredLineSchema } from '../code/coloredLine.ts';
import { fileDiffSchema } from '../code/fileDiff.ts';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { difficultySchema } from '../difficulty/difficulty.ts';
import { filledText, positiveInt, slug } from '../schemas.ts';

/** What a comment is about. The player picks one for each comment. */
export const commentKinds = [
  'correctness',
  'security',
  'performance',
  'missing-test',
  'taste',
] as const;
export const commentKindSchema = z.enum(commentKinds);
export type CommentKind = z.infer<typeof commentKindSchema>;

/** Whether the merge should wait for it, in the words reviewers use. */
export const severitySchema = z.enum(['blocking', 'non-blocking', 'nit']);
export type Severity = z.infer<typeof severitySchema>;

/** A line of a file's diff, counted from the top of that diff, removed lines included. */
const lineRefSchema = z.object({ file: filledText, line: positiveInt });

/** The parts of a review that are written by hand and shown as they are. */
export const reviewTextShape = z.object({
  id: slug,
  title: filledText,
  stack: filledText,
  difficulty: difficultySchema,
  concepts: z.array(conceptIdSchema).check(z.minLength(1)),
  minutes: positiveInt,
  /** One sentence for the lists, which can't give anything away. */
  summary: filledText,
  author: filledText,
  /** What the project is, for someone who has never seen it. */
  project: filledText,
  description: z.object({
    intro: filledText,
    points: z.array(filledText).check(z.minLength(1)),
  }),
  /** What to take away from it, shown at the end. */
  takeaway: filledText,
  lessons: z.array(slug),
});

export const pointTextShape = z.object({
  id: slug,
  kind: commentKindSchema,
  severity: severitySchema,
  title: filledText,
  /** The comment, the way you'd write it to a colleague. */
  comment: filledText,
  /** Why it matters and how it slipped in, with the official names. */
  explanation: filledText,
});

const pointSchema = z.extend(pointTextShape, {
  /** Everywhere in the diff where a comment about it makes sense. The first is the best place. */
  lines: z.array(lineRefSchema).check(z.minLength(1)),
  /** A comment of the same kind counts anywhere in this file. */
  anywhereIn: z.optional(filledText),
  /** A Hidden test that fails on this pull request. */
  failingTest: z.optional(filledText),
  /** Its tests still pass once the rule is deleted. */
  isRuleUntested: z.optional(z.boolean()),
});

const decoySchema = z.object({
  id: slug,
  lines: z.array(lineRefSchema).check(z.minLength(1)),
  /** Why it's right. */
  reply: filledText,
});

const diffSchema = z.object({
  path: filledText,
  /** The whole file as a diff, each line starting with a space, + or -. */
  lines: z.array(z.string()).check(z.minLength(1)),
  /** The build adds colors (tools/review-colors), so they're never in the committed files. */
  colored: z.optional(z.array(coloredLineSchema)),
});

export const reviewRecordingSchema = z.extend(reviewTextShape, {
  version: z.literal(1),
  files: z.array(diffSchema).check(z.minLength(1)),
  /** What a good reviewer would mention. Empty when the pull request is fine. */
  points: z.array(pointSchema),
  /** Lines that look wrong and are right. */
  decoys: z.array(decoySchema),
  /** What the author changed after the review, as short diffs. */
  improvements: z.array(fileDiffSchema),
});

export type ReviewRecording = z.infer<typeof reviewRecordingSchema>;
export type ReviewFile = ReviewRecording['files'][number];
export type ReviewPoint = z.infer<typeof pointSchema>;
export type Decoy = z.infer<typeof decoySchema>;

/** What lists show without downloading the rest. */
export const reviewSummarySchema = z.pick(reviewRecordingSchema, {
  id: true,
  title: true,
  difficulty: true,
  concepts: true,
  minutes: true,
  summary: true,
  stack: true,
});
export type ReviewSummary = z.infer<typeof reviewSummarySchema>;
