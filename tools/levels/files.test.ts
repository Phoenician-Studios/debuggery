import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { copyTree } from './files.ts';

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'debuggery-files-'));
  await mkdir(join(dir, 'from'));
});
afterEach(() => rm(dir, { recursive: true, force: true }));

it.each([
  ['App.tsx', 'CHANGED'],
  ['app.ts', 'CHANGED'],
  ['Shop.java', 'CHANGED'],
  ['logo.png', 'original'],
])('copyTree changes text files only: %s', async (name, expected) => {
  await writeFile(join(dir, 'from', name), 'original');
  await copyTree(join(dir, 'from'), join(dir, 'to'), () => 'CHANGED');
  await expect(readFile(join(dir, 'to', name), 'utf8')).resolves.toBe(expected);
});
