import { PGlite } from '@electric-sql/pglite';
import type { Outcome, Project, RunResult } from '../project.ts';
import { createRunTranscript } from '../runTranscript.ts';
import { executeQuery } from './executeQuery.ts';

/** One database for everything in this process, because starting it takes a second. */
let database: Promise<PGlite> | undefined;

/**
 * Runs a project in SQL without a Worker, for tests and command line tools. It has no time limit,
 * so only give it queries from this repo.
 */
export async function runQueryInPlace(project: Project): Promise<RunResult> {
  database ??= PGlite.create();
  const transcript = createRunTranscript();
  let outcome: Outcome = { kind: 'finished' };
  await executeQuery(project, await database, (event) => {
    transcript.add(event);
    if (event.kind === 'crashed') outcome = event;
  });
  return transcript.endWith(outcome);
}
