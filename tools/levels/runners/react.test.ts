import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { nodeRunner } from './node.ts';
import { usesReact } from './react.ts';

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'debuggery-react-'));
});
afterEach(() => rm(dir, { recursive: true, force: true }));

const writePackage = (contents: object) =>
  writeFile(join(dir, 'package.json'), JSON.stringify({ type: 'module', ...contents }));

describe('usesReact', () => {
  it.each([
    [{ dependencies: { react: '^19.0.0' } }, true],
    [{ dependencies: { hono: '^4.0.0' } }, false],
    [{}, false],
  ])('%j → %s', async (contents, expected) => {
    await writePackage(contents);
    await expect(usesReact(dir)).resolves.toBe(expected);
  });

  it('is false for a project without a package.json', async () => {
    await expect(usesReact(dir)).resolves.toBe(false);
  });
});

describe('nodeRunner.run with React', () => {
  const testThatExpects = (text: string) => `
    import assert from 'node:assert/strict';
    import { test } from 'node:test';
    import { render } from '@testing-library/react';

    test('greets', () => {
      const name: string = 'Ana';
      const { container } = render(<p>Hello {name}</p>);
      assert.equal(container.textContent, '${text}');
    });
  `;

  it.each([
    ['Hello Ana', true],
    ['Hello Zoe', false],
  ])('renders the .tsx tests and compares with "%s"', async (text, passed) => {
    await writePackage({ dependencies: { react: '^19.0.0' } });
    await mkdir(join(dir, 'test'));
    await writeFile(join(dir, 'test', 'greeting.test.tsx'), testThatExpects(text));
    await expect(nodeRunner.run(dir)).resolves.toMatchObject({ passed });
  });

  it.each(['src/greeting.test.tsx', 'tests/greeting.test.tsx', 'test/greeting.test.ts'])(
    'also runs a test the player puts in %s',
    async (path) => {
      await writePackage({ dependencies: { react: '^19.0.0' } });
      await mkdir(join(dir, dirname(path)));
      const failing =
        "import { test } from 'node:test';\ntest('fails', () => { throw new Error('no'); });";
      await writeFile(join(dir, path), failing);
      await expect(nodeRunner.run(dir)).resolves.toMatchObject({ passed: false });
    },
  );
});
