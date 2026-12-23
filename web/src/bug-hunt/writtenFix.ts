import type { LevelProject } from '../levels/recording.ts';
import { allPassed, type Project, type RunResult } from '../runner/project.ts';

/** The player's version of the faulty file, swapped into the Level's project. */
export interface WrittenFix {
  project: LevelProject;
  file: string;
  code: string;
}

/** The Visible tests run first. The Hidden tests only matter once those pass. */
export function visibleTestsFor({ project, file, code }: WrittenFix): Project {
  return { files: { ...project.files, [file]: code }, entries: project.visibleTests };
}

export function hiddenTestsFor({ project, file, code }: WrittenFix): Project {
  return { files: { ...project.files, [file]: code }, entries: project.hiddenTests };
}

/**
 * - `not-yet`: the Visible tests don't pass, or the code didn't run or took too long. That's
 *   work in progress and costs nothing.
 * - `misses-hidden`: it passes the Visible tests and fails a Hidden one, which is a wrong fix.
 * - `fixed`: every test passes.
 */
export type WrittenFixVerdict = 'not-yet' | 'misses-hidden' | 'fixed';

export function judgeWrittenFix(visible: RunResult, hidden: RunResult | null): WrittenFixVerdict {
  if (!allPassed(visible) || !hidden || hidden.outcome.kind !== 'finished') return 'not-yet';
  return allPassed(hidden) ? 'fixed' : 'misses-hidden';
}
