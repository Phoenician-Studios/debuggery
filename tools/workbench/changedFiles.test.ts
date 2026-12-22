import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { findChangedFiles } from './changedFiles.ts';

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'debuggery-changed-'));
});

afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

async function write(path: string, contents: string) {
  await mkdir(join(root, path, '..'), { recursive: true });
  await writeFile(join(root, path), contents);
}

it('lists files that were added or edited, and ignores the rest', async () => {
  await write('original/src/same.js', 'same');
  await write('original/src/edited.js', 'before');
  await write('attempt/src/same.js', 'same');
  await write('attempt/src/edited.js', 'after');
  await write('attempt/test/new.test.js', 'new');

  const changed = await findChangedFiles(join(root, 'original'), join(root, 'attempt'));
  expect(changed).toEqual(['src/edited.js', 'test/new.test.js']);
});
