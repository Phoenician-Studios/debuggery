import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkIds } from './checks.ts';
import { reasonsNotToRelease, type JobOutcome } from './mayRelease.ts';

const planned = (...passed: string[]): JobOutcome => ({
  result: 'success',
  outputs: { passed: JSON.stringify(passed) },
});
const [success, skipped, cancelled, failure] = ['success', 'skipped', 'cancelled', 'failure'].map(
  (result) => ({ result }),
) as [JobOutcome, JobOutcome, JobOutcome, JobOutcome];

describe('reasonsNotToRelease', () => {
  it('has none when every check passed, now or before on the same files', () => {
    expect(reasonsNotToRelease({ plan: planned(), web: success, browser: success })).toEqual([]);
    const jobs = { plan: planned('levels'), web: success, levels: skipped };
    expect(reasonsNotToRelease(jobs)).toEqual([]);
  });

  it('names a check that failed, ran out of time or ended in a way it does not know', () => {
    const jobs = {
      plan: planned('browser'),
      web: success,
      lessons: failure,
      browser: cancelled,
      levels: { result: 'something new' },
    };
    expect(reasonsNotToRelease(jobs)).toEqual([
      'lessons: failure',
      'browser: cancelled',
      'levels: something new',
    ]);
  });

  it('does not take a skipped check for one that passed', () => {
    const jobs = { plan: planned('levels'), browser: skipped, levels: skipped };
    expect(reasonsNotToRelease(jobs)).toEqual(['browser: skipped']);
    expect(reasonsNotToRelease({ plan: { result: 'success' }, web: skipped })).toEqual([
      'web: skipped',
    ]);
  });

  it.each<[string, Record<string, JobOutcome>]>([
    ['plan: failure', { plan: failure, web: success }],
    ['plan: cancelled', { plan: { ...planned('web'), result: 'cancelled' }, web: skipped }],
    ['plan: missing', { web: success }],
  ])('stops at %s, whatever the checks say', (reason, jobs) => {
    expect(reasonsNotToRelease(jobs)).toEqual([reason]);
  });
});

describe('the workflow', () => {
  const workflow = readFileSync('.github/workflows/ci.yml', 'utf8');
  /** Each job's name and its part of the file. */
  const jobs = new Map(
    workflow
      .slice(workflow.indexOf('\njobs:\n'))
      .split(/^ {2}(?=[\w-]+:$)/m)
      .slice(1)
      .map((job) => [job.slice(0, job.indexOf(':')), job]),
  );
  const needs = (job: string) =>
    /^ {4}needs: \[?([^\]\n]+)/m.exec(jobs.get(job) ?? '')?.[1]?.split(', ') ?? [];

  it('releases only on a yes from `ready`, which asks every check', () => {
    // `browser` answers for its parts, and `browser-tests` only repeats it.
    const notAsked = ['browser-part', 'browser-tests', 'ready', 'release'];
    const checks = [...jobs.keys()].filter((job) => !notAsked.includes(job));
    expect(checks.length).toBeGreaterThan(4);
    expect(needs('ready').sort()).toEqual(checks.sort());
    expect(needs('release')).toEqual(['ready']);
    expect(jobs.get('release')).toContain("needs.ready.result == 'success'");
  });

  it('skips a check only under the name that `plan` uses for it', () => {
    for (const name of needs('ready')) {
      const skippedAs = /^ {4}if: .*passed, '(\w+)'/m.exec(jobs.get(name) ?? '')?.[1];
      if (skippedAs === undefined) continue;
      expect(skippedAs).toBe(name);
      expect(checkIds).toContain(skippedAs);
    }
  });

  it('remembers the browser tests only once every part has passed', () => {
    const gate = jobs.get('browser') ?? '';
    expect(needs('browser')).toContain('browser-part');
    expect(gate).toContain('PARTS: ${{ needs.browser-part.result }}');
    expect(gate.indexOf('test "$PARTS" = success')).toBeGreaterThan(0);
    expect(gate.indexOf('test "$PARTS" = success')).toBeLessThan(gate.indexOf('upload-artifact'));
    expect(jobs.get('browser-part')).not.toContain('markers');
  });

  it('has the check `browser-tests` that main asks for, which passes only when `browser` did', () => {
    const check = jobs.get('browser-tests') ?? '';
    // GitHub adds a number to the name of a job with a matrix, and then nothing has this name.
    expect(check).not.toContain('matrix');
    expect(needs('browser-tests')).toEqual(['plan', 'browser']);
    // A skipped check counts as passed, so it also has to run when the parts were cancelled.
    expect(check).toMatch(/^ {4}if: \$\{\{ always\(\) && /m);
    expect(check).toContain('BROWSER: ${{ needs.browser.result }}');
    expect(check).toContain('run: test "$BROWSER" = success');
  });
});
