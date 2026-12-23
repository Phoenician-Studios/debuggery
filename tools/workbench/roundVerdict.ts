import type { TaskResult } from '../rounds/runTasks.ts';
import type { RoundSpec } from '../rounds/spec.ts';
import type { RegressionTestStatus } from './checkAttempt.ts';
import { formatElapsed } from './verdict.ts';

export interface RoundCheck {
  spec: RoundSpec;
  tasks: TaskResult[];
  /** What the player's new test files did on the untouched code. */
  newTests: RegressionTestStatus;
  elapsedMs: number;
}

const newTestNotes: Record<RegressionTestStatus, string> = {
  'catches-the-bug':
    'Your new tests fail on the original code, so they catch something that was broken or missing.',
  'misses-the-bug':
    "Your new tests all pass on the original code, so they don't catch any of the bugs. A test for a bug should fail before the fix.",
  'no-new-tests':
    "You haven't added any tests. In the real round, a failing test before each fix is a big part of what they're looking for.",
  'only-edited-existing-tests':
    'You only edited the existing test files. Put new cases in new files, so the check can run them on the original code.',
  'uses-api-missing-from-original':
    "Your new tests call something the original code doesn't have, so the check can't tell what they catch. Test through the functions that were already there.",
};

/** Lines to print after checking a Round. Pure, so the wording is tested without running anything. */
export function describeRoundCheck({ spec, tasks, newTests, elapsedMs }: RoundCheck): string[] {
  const passedIds = new Set(tasks.filter((task) => task.passed).map((task) => task.taskId));
  const lines = spec.tasks.map((task) => {
    const mark = passedIds.has(task.id) ? '✔' : '✘';
    const kind = task.kind === 'bug' ? 'Bug' : 'Feature';
    return `${mark} ${kind}: ${task.title}`;
  });
  const done = spec.tasks.filter((task) => passedIds.has(task.id)).length;
  const time = `${formatElapsed(elapsedMs)} of the ${spec.minutes} minutes`;
  lines.push(
    '',
    done === spec.tasks.length
      ? `All ${done} done, Hidden tests included, in ${time}.`
      : `${done} of ${spec.tasks.length} done after ${time}.`,
    newTestNotes[newTests],
  );
  return lines;
}

/**
 * What to show for a task that failed: the names of its failing tests, so the player
 * knows what to think about without reading the Hidden test code. If the tests never
 * ran, such as when the code doesn't load, the start of the output says why.
 */
export function describeFailedTask(output: string): string[] {
  const testNames = [...new Set(failingTestNames(output))].filter(
    (name) => !/\.test\.[cm]?[jt]s$/.test(name),
  );
  if (testNames.length > 0) return testNames.map((name) => `  - ${name}`);
  return output.trim().split('\n').slice(0, 20);
}

/**
 * Node's test runner writes TAP when its output isn't a terminal on older versions
 * ("not ok 3 - name") and its spec reporter on newer ones ("✖ name (1.2ms)"), which
 * also repeats each failure in a summary at the end.
 */
function failingTestNames(output: string): string[] {
  const tap = [...output.matchAll(/^\s*not ok \d+ - (.+)$/gm)];
  const spec = [...output.matchAll(/^\s*✖ (.+?)(?: \([\d.]+m?s\))?$/gm)];
  return [...tap, ...spec]
    .map((match) => match[1] ?? '')
    .filter((name) => !/^failing tests:?$/.test(name));
}
