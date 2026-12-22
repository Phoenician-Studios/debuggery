import type { AttemptReport, RegressionTestStatus } from './checkAttempt.ts';

const regressionTestNotes: Record<RegressionTestStatus, string> = {
  'catches-the-bug': 'Your new test fails on the original code, so it really pins this bug down.',
  'misses-the-bug':
    "Your new test passes on the original buggy code too, so it wouldn't have caught this bug. Make it fail without your fix.",
  'no-new-tests':
    'You fixed it without adding a test. In an interview, a regression test that fails before the fix is what shows you understood the bug.',
  'only-edited-existing-tests':
    "You only edited the existing test file, which already fails on the buggy code, so there's no telling whether your new case catches the bug. Put it in a new test file.",
  'uses-api-missing-from-original':
    'Your new test calls something only your fix added, so on the original code it fails for that reason instead of exposing the bug. Test the behaviour through the existing API instead.',
};

/** Lines to print after a check. Pure, so the wording is tested without running anything. */
export function describeAttempt(report: AttemptReport, elapsedMs: number): string[] {
  const lines: string[] = [];
  if (report.changedSourceFiles.length === 0) {
    lines.push("You haven't changed any source files yet.");
  }
  lines.push(
    report.passesAllTests
      ? `✔ Every test passes, Hidden tests included. Time: ${formatElapsed(elapsedMs)}.`
      : '✘ Some tests still fail. The Hidden tests try cases the Visible test doesn’t, so a fix that only satisfies the Visible test won’t pass.',
  );
  // Nagging about a missing test before the fix even works would just be noise.
  if (report.passesAllTests || report.regressionTest !== 'no-new-tests') {
    lines.push(regressionTestNotes[report.regressionTest]);
  }
  return lines;
}

export function formatElapsed(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.round(elapsedMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes === 0 ? `${seconds}s` : `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}
