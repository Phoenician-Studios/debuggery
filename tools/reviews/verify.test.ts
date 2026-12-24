import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { recordReview } from './verify.ts';

const fixture = fileURLToPath(new URL('./__fixtures__/dim-a-lamp/', import.meta.url));

let dirs: string[] = [];
async function copyFixture(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'debuggery-review-test-'));
  dirs.push(dir);
  await cp(fixture, dir, { recursive: true });
  return dir;
}

/** Changes one piece of text in a file, and fails if it isn't there. */
async function edit(dir: string, path: string, from: string, to: string) {
  const file = join(dir, path);
  const text = await readFile(file, 'utf8');
  expect(text).toContain(from);
  await writeFile(file, text.replace(from, to));
}

// Every test runs the compiler three times and the project's tests up to seven times.
vi.setConfig({ testTimeout: 60_000 });

afterEach(async () => {
  await Promise.all(dirs.map((dir) => rm(dir, { recursive: true, force: true })));
  dirs = [];
});

describe('recordReview', () => {
  it('records the diff, where each problem is and what the author changed', async () => {
    const { files, points, decoys, improvements } = await recordReview(fixture);
    expect(files.map(({ path }) => path)).toEqual(['src/lamp.ts', 'test/lamp.test.ts']);
    expect(files[0]?.lines.slice(0, 2)).toEqual([' export const brightest = 10;', '+']);
    expect(points).toMatchObject([
      { lines: [{ file: 'src/lamp.ts', line: 6 }], failingTest: 'stops at off' },
      { lines: [{ file: 'src/lamp.ts', line: 5 }], isRuleUntested: true },
    ]);
    expect(decoys[0]?.lines).toEqual([{ file: 'src/lamp.ts', line: 4 }]);
    expect(improvements[0]?.lines).toContain('+  return Math.max(0, level - by);');
  });

  it.each([
    [
      'a problem that no Hidden test shows',
      ['hidden/test/lamp.hidden.test.ts', 'dim(2, 3), 0', 'dim(2, 2), 0'],
      'this Hidden test should fail on the pull request: stops at off',
    ],
    [
      'a Hidden test that fails for a reason nobody wrote down',
      ['hidden/test/lamp.hidden.test.ts', 'dim(2, 0), 2', 'dim(2, 0), 3'],
      'no point explains it: leaves the lamp alone',
    ],
    [
      'a decoy that no Hidden test defends',
      ['review.json', 'leaves the lamp alone for a step of zero', 'something else'],
      '"step-of-zero" is right: something else',
    ],
    [
      'an improved version that still has a problem',
      ['improved/src/lamp.ts', 'Math.max(0, level - by)', 'level - by'],
      'fail on the improved version: stops at off',
    ],
    [
      'a missing test that is there after all',
      ['pull-request/test/lamp.test.ts', 'dim(brightest, 3), 7', 'dim(7, -1), 7'],
      'catch it when "negative-rule" is deleted',
    ],
    [
      'a pull request whose own tests fail',
      ['pull-request/test/lamp.test.ts', 'dim(brightest, 3), 7', 'dim(brightest, 3), 8'],
      'proposed: its tests should pass',
    ],
    [
      'code that does not type-check',
      ['pull-request/src/lamp.ts', 'by: number)', 'by: string)'],
      "proposed: it doesn't type-check",
    ],
    [
      'a comment on a line that is not there',
      ['review.json', '"return level - by;"', '"return level;"'],
      'should have this line once, but has it 0 times',
    ],
    [
      'a repeated line that is only there once',
      ['review.json', '"return level - by;"', '"return level - by;", "isRepeated": true'],
      'should have this line more than once, but has it 1 times',
    ],
  ])('refuses %s', async (_, [path, from, to], message) => {
    const dir = await copyFixture();
    await edit(dir, path ?? '', from ?? '', to ?? '');
    await expect(recordReview(dir)).rejects.toThrow(message);
  });

  it('wants a deleted rule to matter', async () => {
    const dir = await copyFixture();
    await cp(join(dir, 'pull-request/src'), join(dir, 'without/negative-rule/src'), {
      recursive: true,
    });
    await expect(recordReview(dir)).rejects.toThrow('changes nothing that a Hidden test sees');
  });
});
