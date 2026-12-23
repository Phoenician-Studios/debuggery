import { describe, expect, it } from 'vitest';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { nodeRunner } from './node.ts';
import { RunnerError } from './types.ts';

describe('nodeRunner.failedOnMissingApi', () => {
  it.each([
    ['TypeError: sums.emptySum is not a function', true],
    ['ReferenceError: emptySum is not defined', true],
    [
      "SyntaxError: The requested module '../src/sum.js' does not provide an export named 'x'",
      true,
    ],
    ['AssertionError [ERR_ASSERTION]: Expected values to be strictly equal: 5 !== 6', false],
  ])('%s → %s', (output, expected) => {
    expect(nodeRunner.failedOnMissingApi(output)).toBe(expected);
  });
});

describe('nodeRunner.run with TypeScript', () => {
  async function projectWith(source: string): Promise<string> {
    const dir = await mkdtemp(join(tmpdir(), 'debuggery-ts-'));
    await mkdir(join(dir, 'test'));
    await writeFile(join(dir, 'package.json'), '{ "type": "module" }');
    await writeFile(join(dir, 'test', 'sample.test.ts'), source);
    return dir;
  }

  it('runs .test.ts files with their types stripped', async () => {
    const dir = await projectWith(
      "import { test } from 'node:test';\nconst answer: number = 42;\ntest('typed', () => {\n  if (answer !== 42) throw new Error('wrong');\n});\n",
    );
    await expect(nodeRunner.run(dir)).resolves.toMatchObject({ passed: true });
  });

  it('reports syntax Node cannot strip, such as an enum, as a project that does not load', async () => {
    const dir = await projectWith(
      "import { test } from 'node:test';\nenum Colour { Red }\ntest('enum', () => {\n  void Colour.Red;\n});\n",
    );
    await expect(nodeRunner.run(dir)).rejects.toThrow(RunnerError);
  });
});
