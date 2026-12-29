import { describeError, placeOf } from './errorPlace.ts';
import { formatLogLine } from './formatValue.ts';
import { createModuleLoader } from './modules.ts';
import { assert, comparisonIn } from './node/assert.ts';
import { createTestSuite } from './node/testSuite.ts';
import type { Project, RunEvent } from './project.ts';
import { ignoreStrayErrors, type StrayErrors } from './strayErrors.ts';
import { createTimers } from './timers.ts';

/** Enough to be useful, and few enough that a logging loop can't bury the page. */
const maxLogs = 200;

interface ExecuteOptions {
  report: (event: RunEvent) => void;
  strayErrors?: StrayErrors;
}

/**
 * Runs a project right here, reporting events as they happen. It can't stop code that never
 * finishes, so in the browser it's always inside a Worker (see `runProject`).
 */
export async function execute(
  { files, entries }: Project,
  { report, strayErrors = ignoreStrayErrors }: ExecuteOptions,
): Promise<void> {
  const paths = Object.keys(files);
  const { run, hasTests, reportStrayError, ...nodeTest } = createTestSuite();
  const timers = createTimers();
  const strayError = new Promise<never>((_, reject) => {
    strayErrors.listen((error) => {
      reportStrayError(error);
      reject(error);
    });
  });
  // Only a run without tests waits for this. Otherwise the error belongs to a test.
  strayError.catch(() => undefined);

  const loader = createModuleLoader({
    files,
    builtIns: {
      'node:test': asModule(nodeTest.test, nodeTest),
      'node:assert/strict': asModule(assert, assert),
    },
    globals: { console: createConsole(report), ...timers.globals },
  });

  report({ kind: 'started' });
  try {
    for (const entry of entries) await loader.load(entry);
    // Tests say when they're done. Anything else is done when its last timer is.
    if (!hasTests()) await Promise.race([timers.allDone(strayErrors.caughtUp), strayError]);
  } catch (error) {
    report({ kind: 'crashed', message: describeError(error), place: placeOf(error, paths) });
    return;
  }
  await run({
    caughtUp: strayErrors.caughtUp,
    onStart: (name) => report({ kind: 'test-started', name }),
    onFinish: (test) => report({ kind: 'test-finished', test }),
    describeFailure: (error) => {
      const comparison = comparisonIn(error);
      if (comparison) return comparison;
      const place =
        error instanceof Error && error.name !== 'AssertionError' && placeOf(error, paths);
      const message = describeError(error);
      return { message: place ? `${message} (line ${place.line})` : message };
    },
  });
  report({ kind: 'finished' });
}

/** Shapes a built-in the way compiled `import x from` and `import { x } from` expect. */
function asModule(defaultExport: unknown, named: object): object {
  return { ...named, default: defaultExport, __esModule: true };
}

function createConsole(report: (event: RunEvent) => void) {
  let count = 0;
  const log = (...values: unknown[]) => {
    count += 1;
    if (count <= maxLogs) report({ kind: 'logged', text: formatLogLine(values) });
    if (count === maxLogs + 1) report({ kind: 'logged', text: 'More output was left out.' });
  };
  return { log, info: log, debug: log, warn: log, error: log };
}
