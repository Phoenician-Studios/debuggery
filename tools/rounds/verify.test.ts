import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { verifyRound } from './verify.ts';

const fixture = fileURLToPath(new URL('./__fixtures__/tally/', import.meta.url));

let dirs: string[] = [];
async function copyFixture(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'debuggery-round-test-'));
  dirs.push(dir);
  await cp(fixture, dir, { recursive: true });
  return dir;
}

afterEach(async () => {
  await Promise.all(dirs.map((dir) => rm(dir, { recursive: true, force: true })));
  dirs = [];
});

describe('verifyRound', () => {
  it('finds no problems with a Round that works as designed', async () => {
    expect(await verifyRound(fixture)).toEqual([]);
  });

  it('wants the shipped tests to pass', async () => {
    const dir = await copyFixture();
    await writeFile(
      join(dir, 'project/test/tally.test.js'),
      "import { test } from 'node:test';\ntest('broken', () => { throw new Error('no'); });\n",
    );
    // The shipped tests also run with every task, so the tasks fail with the solution too.
    expect(await verifyRound(dir)).toContainEqual(
      expect.stringContaining('the shipped tests should pass'),
    );
  });

  it('catches a task that passes before anything is fixed', async () => {
    const dir = await copyFixture();
    await writeFile(
      join(dir, 'hidden/test/round-count.test.js'),
      "import { test } from 'node:test';\ntest('nothing', () => {});\n",
    );
    const problems = await verifyRound(dir);
    expect(problems).toContain('tally: task count already passes before anything is fixed');
  });

  it('catches a solution that fails a task', async () => {
    const dir = await copyFixture();
    await cp(join(dir, 'project/src/tally.js'), join(dir, 'solution/src/tally.js'));
    const problems = await verifyRound(dir);
    expect(problems).toEqual(
      expect.arrayContaining([
        expect.stringContaining('task count fails with the solution'),
        expect.stringContaining('task reset fails with the solution'),
      ]),
    );
  });

  it('catches a near-miss that passes its task', async () => {
    const dir = await copyFixture();
    await cp(
      join(dir, 'solution/src/tally.js'),
      join(dir, 'near-misses/only-small-lists/src/tally.js'),
    );
    expect(await verifyRound(dir)).toEqual(['tally: near-miss only-small-lists passes task count']);
  });

  it.each([
    ['has a syntax error', 'export function countAbove(numbers {'],
    ['lacks the function its task tests', 'export const reset = () => 0;'],
  ])('refuses a near-miss that %s, because its tests never ran', async (_, source) => {
    const dir = await copyFixture();
    await writeFile(join(dir, 'near-misses/only-small-lists/src/tally.js'), source);
    expect(await verifyRound(dir)).toEqual([
      expect.stringMatching(
        /^tally: near-miss only-small-lists doesn't load, so it proves nothing about task count\n[^]*SyntaxError/,
      ),
    ]);
  });

  it('reports missing and stray files before running anything', async () => {
    const dir = await copyFixture();
    await rm(join(dir, 'hidden/test/round-reset.test.js'));
    await writeFile(join(dir, 'hidden/test/round-extra.test.js'), '');
    await rm(join(dir, 'project/BRIEF.md'));
    expect(await verifyRound(dir)).toEqual([
      'tally: project/BRIEF.md is missing',
      'tally: hidden/test/round-reset.test.js is missing',
      "tally: hidden/test/round-extra.test.js doesn't belong to any task",
    ]);
  });
});
