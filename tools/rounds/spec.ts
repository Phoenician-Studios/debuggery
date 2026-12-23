import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';

const idSchema = z.string().regex(/^[a-z0-9-]+$/);

/** The hand-written part of a Round: rounds/<id>/round.json. The brief is project/BRIEF.md. */
export const roundSpecSchema = z
  .object({
    id: idSchema,
    title: z.string().min(1),
    language: z.enum(['javascript', 'typescript']),
    stack: z.string().min(1),
    /** How long the Round should take, shown when it starts. */
    minutes: z.number().int().positive(),
    /** Each task's Hidden tests are in hidden/test/round-<task id>.test.(js|ts). */
    tasks: z
      .array(
        z.object({
          id: idSchema,
          kind: z.enum(['bug', 'feature']),
          title: z.string().min(1),
          /** Shown once the Round is solved or revealed: what was wrong, or what to watch for. */
          debrief: z.string().min(1),
        }),
      )
      .min(1),
    /** Believable wrong answers in near-misses/<id>/, each proven to fail its task. */
    nearMisses: z.array(
      z.object({
        id: idSchema,
        task: idSchema,
        summary: z.string().min(1),
      }),
    ),
  })
  .refine((spec) => new Set(spec.tasks.map((task) => task.id)).size === spec.tasks.length, {
    message: 'Task ids must be unique',
  })
  .refine(
    (spec) =>
      spec.nearMisses.every((nearMiss) => spec.tasks.some(({ id }) => id === nearMiss.task)),
    { message: 'Every near-miss must name one of the tasks' },
  );

export type RoundSpec = z.infer<typeof roundSpecSchema>;
export type RoundTask = RoundSpec['tasks'][number];

export async function readRoundSpec(roundDir: string): Promise<RoundSpec> {
  const raw: unknown = JSON.parse(await readFile(join(roundDir, 'round.json'), 'utf8'));
  return roundSpecSchema.parse(raw);
}

/** The Hidden test file for one task, relative to the Round's hidden/ folder. */
export function hiddenTestPath(spec: RoundSpec, taskId: string): string {
  const extension = spec.language === 'typescript' ? 'ts' : 'js';
  return join('test', `round-${taskId}.test.${extension}`);
}
