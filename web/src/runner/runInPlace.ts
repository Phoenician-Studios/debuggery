import { execute } from './execute.ts';
import type { Outcome, Project, RunResult } from './project.ts';
import { createRunTranscript } from './runTranscript.ts';

/**
 * Runs a project without a Worker, for tests and command line tools. It has no time limit, so
 * only give it code from this repo.
 */
export async function runInPlace(project: Project): Promise<RunResult> {
  const transcript = createRunTranscript();
  let outcome: Outcome = { kind: 'finished' };
  await execute(project, {
    report: (event) => {
      transcript.add(event);
      if (event.kind === 'crashed') outcome = event;
    },
  });
  return transcript.endWith(outcome);
}
