import { describeError, placeOf } from './errorPlace.ts';
import { formatLogLine } from './formatValue.ts';
import { createModuleLoader } from './modules.ts';
import { assert } from './node/assert.ts';
import { createTestSuite } from './node/testSuite.ts';
import type { Project, RunEvent } from './project.ts';

/** Enough to be useful, and few enough that a logging loop can't bury the page. */
const maxLogs = 200;

interface ExecuteOptions {
  report: (event: RunEvent) => void;
  /** Subscribes to errors nothing caught, which only the surrounding environment can see. */
  onStrayError?: (listener: (error: unknown) => void) => void;
}

/**
 * Runs a project right here, reporting events as they happen. It can't stop code that never
 * finishes, so in the browser it's always inside a Worker (see `runProject`).
 */
export async function execute(
  { files, entries }: Project,
  { report, onStrayError }: ExecuteOptions,
): Promise<void> {
  const paths = Object.keys(files);
  const { run, reportStrayError, ...nodeTest } = createTestSuite();
  onStrayError?.(reportStrayError);

  const loader = createModuleLoader({
    files,
    builtIns: {
      'node:test': asModule(nodeTest.test, nodeTest),
      'node:assert/strict': asModule(assert, assert),
    },
    console: createConsole(report),
  });

  report({ kind: 'started' });
  try {
    for (const entry of entries) await loader.load(entry);
  } catch (error) {
    report({ kind: 'crashed', message: describeError(error), place: placeOf(error, paths) });
    return;
  }
  await run({
    onStart: (name) => report({ kind: 'test-started', name }),
    onFinish: (test) => report({ kind: 'test-finished', test }),
    describeFailure: (error) => {
      const place =
        error instanceof Error && error.name !== 'AssertionError' && placeOf(error, paths);
      return place ? `${describeError(error)} (line ${place.line})` : describeError(error);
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
