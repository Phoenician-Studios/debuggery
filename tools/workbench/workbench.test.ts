import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { nodeRunner } from '../levels/runners/node.ts';
import { checkAttempt } from './checkAttempt.ts';
import { startSession, SessionError, type SessionFolders } from './session.ts';

const levelDir = fileURLToPath(new URL('../levels/__fixtures__/sum/', import.meta.url));

const correctSum = `export function sum(numbers) {
  let total = 0;
  for (let i = 0; i < numbers.length; i++) total += numbers[i];
  return total;
}
`;

const testHeader = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sum } from '../src/sum.js';
`;

let workbenchDir: string;
let hiddenTestsDir: string;
let folders: SessionFolders;

beforeEach(async () => {
  workbenchDir = await mkdtemp(join(tmpdir(), 'debuggery-workbench-test-'));
  // Stronger Hidden tests than the fixture's own, so special-casing [1, 2, 3] is caught.
  hiddenTestsDir = join(workbenchDir, 'hidden');
  await mkdir(join(hiddenTestsDir, 'test'), { recursive: true });
  await writeFile(
    join(hiddenTestsDir, 'test', 'hidden.test.js'),
    `${testHeader}test('any list', () => assert.equal(sum([5, 7]), 12));\n`,
  );
  folders = await startSession({
    sourceDir: levelDir,
    id: 'sum',
    workbenchDir,
    fresh: false,
    now: new Date('2026-12-21T12:00:00Z'),
  });
});

afterEach(async () => {
  await rm(workbenchDir, { recursive: true, force: true });
});

async function editAttempt(path: string, contents: string) {
  await mkdir(join(folders.attempt, path, '..'), { recursive: true });
  await writeFile(join(folders.attempt, path), contents);
}

function check() {
  return checkAttempt({ folders, hiddenTestsDir, runner: nodeRunner });
}

describe('startSession', () => {
  it('copies the project without its marker comments', async () => {
    const source = await readFile(join(folders.attempt, 'src', 'sum.js'), 'utf8');
    expect(source).not.toContain('@fault');
    expect(source).not.toContain('@probe');
  });

  it('refuses to overwrite an attempt unless asked to start fresh', async () => {
    const restart = { sourceDir: levelDir, id: 'sum', workbenchDir, now: new Date() };
    await expect(startSession({ ...restart, fresh: false })).rejects.toBeInstanceOf(SessionError);
    await expect(startSession({ ...restart, fresh: true })).resolves.toEqual(folders);
  });
});

describe('checkAttempt', () => {
  it('fails an untouched attempt', async () => {
    const report = await check();
    expect(report.passesAllTests).toBe(false);
    expect(report.changedSourceFiles).toEqual([]);
    expect(report.regressionTest).toBe('no-new-tests');
  });

  it('passes a real fix whose new test fails on the buggy code', async () => {
    await editAttempt('src/sum.js', correctSum);
    await editAttempt(
      'test/first-number.test.js',
      `${testHeader}test('counts the first number', () => assert.equal(sum([4]), 4));\n`,
    );
    const report = await check();
    expect(report.passesAllTests).toBe(true);
    expect(report.changedSourceFiles).toEqual(['src/sum.js']);
    expect(report.addedTestFiles).toEqual(['test/first-number.test.js']);
    expect(report.regressionTest).toBe('catches-the-bug');
  });

  it("fails a fix that special-cases the Visible test's input", async () => {
    await editAttempt(
      'src/sum.js',
      `export function sum(numbers) {\n  if (numbers.join() === '1,2,3') return 6;\n  return 0;\n}\n`,
    );
    expect((await check()).passesAllTests).toBe(false);
  });

  it('spots a new test that would not have caught the bug', async () => {
    await editAttempt('src/sum.js', correctSum);
    await editAttempt(
      'test/empty.test.js',
      `${testHeader}test('empty list', () => assert.equal(sum([]), 0));\n`,
    );
    expect((await check()).regressionTest).toBe('misses-the-bug');
  });

  it('replays a new test together with the fixture file it reads', async () => {
    await editAttempt('src/sum.js', correctSum);
    await editAttempt('test/fixtures/empty.json', '[]');
    await editAttempt(
      'test/empty-from-fixture.test.js',
      `${testHeader}import { readFileSync } from 'node:fs';
test('empty list from a fixture', () => {
  const numbers = JSON.parse(readFileSync(new URL('./fixtures/empty.json', import.meta.url)));
  assert.equal(sum(numbers), 0);
});
`,
    );
    const report = await check();
    // An empty list sums to 0 on the buggy code too, so this test can't be a regression test.
    // Without the fixture it would crash on the missing file and look like it caught the bug.
    expect(report.regressionTest).toBe('misses-the-bug');
    expect(report.changedSourceFiles).toEqual(['src/sum.js']);
  });

  it('does not credit a test that only fails because it calls a function the fix added', async () => {
    await editAttempt('src/sum.js', `${correctSum}export const emptySum = () => sum([]);\n`);
    await editAttempt(
      'test/empty-sum.test.js',
      `import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as sums from '../src/sum.js';

test('empty sum', () => assert.equal(sums.emptySum(), 0));
`,
    );
    expect((await check()).regressionTest).toBe('uses-api-missing-from-original');
  });

  it('says when the only test change is to the existing Visible test file', async () => {
    await editAttempt('src/sum.js', correctSum);
    const visibleTest = await readFile(join(folders.attempt, 'test', 'sum.test.js'), 'utf8');
    await editAttempt(
      'test/sum.test.js',
      `${visibleTest}\ntest('one number', () => assert.equal(sum([4]), 4));\n`,
    );
    expect((await check()).regressionTest).toBe('only-edited-existing-tests');
  });

  it('reports a syntax error as a failed attempt, not a crash', async () => {
    await editAttempt('src/sum.js', 'export function sum(numbers {');
    const report = await check();
    expect(report.passesAllTests).toBe(false);
    expect(report.testOutput).toMatch(/SyntaxError/);
  });
});
