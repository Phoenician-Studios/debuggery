import { describe, expect, it } from 'vitest';
import { execute } from './execute.ts';
import { allPassed, type RunEvent } from './project.ts';
import { runInPlace } from './runInPlace.ts';
import { ignoreStrayErrors } from './strayErrors.ts';

const run = (source: string) => runInPlace({ files: { 'main.ts': source }, entries: ['main.ts'] });

const nodeTests = `
import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
`;

describe('running a project', () => {
  it('runs TypeScript with its imports and reports each test', async () => {
    const result = await runInPlace({
      files: {
        'src/add.ts': `
          import type { Sum } from './types.ts';
          export const add: Sum = (a, b) => a + b;`,
        'src/types.ts': 'export type Sum = (a: number, b: number) => number;',
        'test/add.test.ts': `${nodeTests}
          import { add } from '../src/add.ts';
          test('adds', () => assert.equal(add(1, 2), 3));
          test('adds wrongly', () => assert.equal(add(1, 2), 4));`,
      },
      entries: ['test/add.test.ts'],
    });
    expect(result.outcome).toEqual({ kind: 'finished' });
    expect(result.tests).toEqual([
      { name: 'adds', passed: true },
      {
        name: 'adds wrongly',
        passed: false,
        comparison: {
          kind: 'values',
          expected: [{ text: '4', differs: true }],
          received: [{ text: '3', differs: true }],
        },
      },
    ]);
    expect(allPassed(result)).toBe(false);
  });

  it("reports a test's own message apart from the values it compared", async () => {
    const { tests } = await run(`${nodeTests}
      test('counts', () => assert.equal(1, 2, 'counts every page'));
      test('explains', () => assert.throws(() => { throw new Error('no') }, { message: 'yes' }));
      test('refuses', () => assert.throws(() => 1));`);
    expect(tests).toMatchObject([
      { message: 'counts every page', comparison: { received: [{ text: '1' }] } },
      { message: "The error's message is different", comparison: { received: [{ text: "'no'" }] } },
      { message: 'Expected an error, but nothing was thrown' },
    ]);
    expect(tests[2]).not.toHaveProperty('comparison');
  });

  it('prints console output in order and allows await at the top level', async () => {
    const { logs } = await run(`
      console.log('first', { n: 1 });
      const later = await Promise.resolve('second');
      console.error(later);`);
    expect(logs).toEqual(['first { n: 1 }', 'second']);
  });

  it('cuts off a flood of output', async () => {
    const { logs } = await run('for (let i = 0; i < 500; i += 1) console.log(i);');
    expect(logs).toHaveLength(201);
    expect(logs.at(-1)).toBe('More output was left out.');
  });

  it('runs the steps around each test, even after a failure', async () => {
    const { logs } = await run(`${nodeTests}
      beforeEach(() => console.log('before'));
      afterEach(() => console.log('after'));
      test('one', () => { throw new Error('no'); });
      test('two', () => {});`);
    expect(logs).toEqual(['before', 'after', 'before', 'after']);
  });

  it('says which line an unexpected error came from', async () => {
    const { tests } = await run(`${nodeTests}
      test('reads a name', () => {
        const nobody = null;
        return nobody.name;
      });`);
    expect(tests[0]?.message).toMatch(/^TypeError: Cannot read .* \(line 7\)$/);
  });

  it('points at the line that does not parse', async () => {
    const { outcome } = await run('const a = 1;\nconst b = (;\n');
    expect(outcome).toMatchObject({ kind: 'crashed', place: { path: 'main.ts', line: 2 } });
  });

  it('catches mistakes only the engine notices, like assigning a name twice', async () => {
    const { outcome } = await run('const a = 1;\nconst a = 2;\n');
    expect(outcome).toMatchObject({ kind: 'crashed', message: expect.stringContaining("'a'") });
  });

  it('points at the line that threw while loading', async () => {
    const { outcome } = await run("\nthrow new Error('Not ready');");
    expect(outcome).toEqual({
      kind: 'crashed',
      message: 'Error: Not ready',
      place: { path: 'main.ts', line: 2 },
    });
  });

  it.each([
    ["import React from 'react'; React;", /Can't import 'react'/],
    ["import { a } from './missing.ts'; a;", /Can't find '.\/missing.ts'/],
  ])('explains an import that has nowhere to go: %s', async (source, message) => {
    const { outcome } = await run(source);
    expect(outcome).toMatchObject({ kind: 'crashed', message: expect.stringMatching(message) });
  });

  it('runs code that only mentions an import in a comment or a string', async () => {
    const { logs } = await run(`// require('missing')
      console.log("require('missing')");`);
    expect(logs).toEqual(["require('missing')"]);
  });

  it('lets two files import each other', async () => {
    const { logs } = await runInPlace({
      files: {
        'even.ts': `import { isOdd } from './odd.ts';
          export const isEven = (n: number): boolean => n === 0 || isOdd(n - 1);`,
        'odd.ts': `import { isEven } from './even.ts';
          export const isOdd = (n: number): boolean => n !== 0 && isEven(n - 1);`,
        'main.ts': "import { isEven } from './even.ts'; console.log(isEven(10));",
      },
      entries: ['main.ts'],
    });
    expect(logs).toEqual(['true']);
  });

  it("doesn't mind names Node gives a meaning to", async () => {
    const { logs } = await run("const module = 'mine'; console.log(module);");
    expect(logs).toEqual(['mine']);
  });

  it('waits for work the code started without awaiting it', async () => {
    const { logs } = await run(`
      const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      async function boilWater() {
        await pause(5);
        await pause(5);
        console.log('water ready');
      }
      boilWater();
      console.log('pouring');`);
    expect(logs).toEqual(['pouring', 'water ready']);
  });

  it('waits for an interval until it is cleared, and never for a cancelled timer', async () => {
    const { logs } = await run(`
      let count = 0;
      const ticking = setInterval((word: string) => {
        console.log(word, (count += 1));
        if (count === 2) clearInterval(ticking);
      }, 1, 'tick');
      clearTimeout(setTimeout(() => console.log('never'), 60_000));
      clearTimeout(undefined);`);
    expect(logs).toEqual(['tick 1', 'tick 2']);
  });

  it('reports an error nothing caught when there are no tests to blame', async () => {
    const events: RunEvent[] = [];
    await execute(
      { files: { 'main.ts': 'setTimeout(() => {}, 60_000);' }, entries: ['main.ts'] },
      {
        report: (event) => events.push(event),
        strayErrors: {
          ...ignoreStrayErrors,
          listen: (listener) => listener(new Error('Lost')),
        },
      },
    );
    expect(events.at(-1)).toMatchObject({ kind: 'crashed', message: 'Error: Lost' });
  });

  it("doesn't wait for leftover timers once the tests are done", async () => {
    const { outcome } = await run(`${nodeTests}
      test('leaves a timer', () => { setTimeout(() => {}, 60_000); });`);
    expect(outcome).toEqual({ kind: 'finished' });
  });

  it("doesn't count a run without tests as passed", async () => {
    expect(allPassed(await run('1 + 1;'))).toBe(false);
  });
});
