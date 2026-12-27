import type { Outcome, RunResult } from './project.ts';

/** What the code printed. */
export function ConsoleOutput({ logs }: { logs: readonly string[] }) {
  if (logs.length === 0) return null;
  return (
    <section className="console" aria-label="Console">
      <p className="console__label">Console</p>
      <pre>{logs.join('\n')}</pre>
    </section>
  );
}

interface StoppedEarlyProps {
  outcome: Outcome;
  /** What usually takes forever in this language. */
  suspects?: string;
}

const suspectsInTypeScript =
  "a loop that never ends, a promise that never settles or a timer that's never cleared";

/** Why a run stopped before the end, or nothing if it didn't. */
export function StoppedEarly({ outcome, suspects = suspectsInTypeScript }: StoppedEarlyProps) {
  if (outcome.kind === 'finished') return null;
  return <p className="run-problem">{explain(outcome, suspects)}</p>;
}

function explain(outcome: Exclude<Outcome, { kind: 'finished' }>, suspects: string): string {
  if (outcome.kind === 'crashed') {
    return outcome.place ? `Line ${outcome.place.line}: ${outcome.message}` : outcome.message;
  }
  const during = outcome.during ? ` during “${outcome.during}”` : '';
  return `Stopped after ${outcome.seconds} seconds${during}. Look for ${suspects}.`;
}

/** One sentence on how the tests went, for the status line. */
export function summarize({ tests, outcome }: RunResult): string {
  const failed = tests.filter((test) => !test.passed).length;
  if (outcome.kind === 'crashed') return "Your code didn't run.";
  if (outcome.kind === 'timed-out') return 'Your code took too long.';
  if (failed === 0) return `All ${tests.length} tests pass.`;
  return `${failed} of ${tests.length} tests ${failed === 1 ? 'fails' : 'fail'}.`;
}
