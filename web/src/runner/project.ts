import { z } from 'zod/mini';
import { positiveInt } from '../schemas.ts';

/** A small program to run: every file it has, and which of them to start from. */
export interface Project {
  /** Source by path, such as `src/cart.ts`. Imports between files are relative. */
  files: Readonly<Record<string, string>>;
  /** The files to run, in order. For a tested project these are the test files. */
  entries: readonly string[];
}

const comparedTableSchema = z.object({
  columns: z.array(z.string()),
  rows: z.array(
    z.object({
      values: z.array(z.nullable(z.string())),
      /** For each value, whether the other table has a different one, or doesn't have the row. */
      differs: z.array(z.boolean()),
    }),
  ),
  /** How many more rows there are than the ones here. */
  rowsLeft: z.number(),
});

/** Part of a printed value. */
const pieceSchema = z.object({
  text: z.string(),
  /** Whether the other value has something else here, or nothing. */
  differs: z.boolean(),
});

/** What a test expected, and what it got. */
const comparisonSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('tables'),
    expected: comparedTableSchema,
    received: comparedTableSchema,
  }),
  z.object({
    kind: z.literal('values'),
    expected: z.array(pieceSchema),
    received: z.array(pieceSchema),
  }),
]);

export const testResultSchema = z.object({
  name: z.string(),
  passed: z.boolean(),
  /** Why it failed, or what else there is to say about the comparison. */
  message: z.optional(z.string()),
  comparison: z.optional(comparisonSchema),
});

/** Where a problem was found, when it can be pinned to a line the player can see. */
const placeSchema = z.object({ path: z.string(), line: positiveInt });

/** What a running project reports, in the order it happens. */
export const runEventSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('started') }),
  z.object({ kind: z.literal('logged'), text: z.string() }),
  z.object({ kind: z.literal('test-started'), name: z.string() }),
  z.object({ kind: z.literal('test-finished'), test: testResultSchema }),
  /** The code never got as far as its tests: it doesn't parse, or it threw while loading. */
  z.object({ kind: z.literal('crashed'), message: z.string(), place: z.optional(placeSchema) }),
  z.object({ kind: z.literal('finished') }),
]);

export type TestResult = z.infer<typeof testResultSchema>;
export type ComparedTable = z.infer<typeof comparedTableSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;
export type TableComparison = Extract<Comparison, { kind: 'tables' }>;
export type ValueComparison = Extract<Comparison, { kind: 'values' }>;
export type Piece = z.infer<typeof pieceSchema>;
export type Place = z.infer<typeof placeSchema>;
export type RunEvent = z.infer<typeof runEventSchema>;

export type Outcome =
  | { kind: 'finished' }
  | { kind: 'crashed'; message: string; place?: Place | undefined }
  /** `during` names the test that was running, if it had got that far. */
  | { kind: 'timed-out'; seconds: number; during?: string | undefined };

export interface RunResult {
  logs: readonly string[];
  tests: readonly TestResult[];
  outcome: Outcome;
}

/** Whether every test ran and passed. A run without tests hasn't proved anything. */
export function allPassed({ tests, outcome }: RunResult): boolean {
  return outcome.kind === 'finished' && tests.length > 0 && tests.every((test) => test.passed);
}
