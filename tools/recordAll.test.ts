import { mkdir, mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { DownloadError, RunnerError } from './levels/runners/types.ts';
import { recordAll } from './recordAll.ts';

let folder: string;
const { argv } = process;

beforeEach(async () => {
  folder = await mkdtemp(join(tmpdir(), 'debuggery-record-'));
  for (const id of ['a', 'b']) await mkdir(join(folder, 'source', id), { recursive: true });
  process.argv = ['node', 'record.ts'];
  vi.spyOn(console, 'log').mockReturnValue();
  vi.spyOn(console, 'error').mockReturnValue();
});

afterEach(() => {
  process.argv = argv;
  process.exitCode = undefined;
  vi.restoreAllMocks();
});

/** Records the first item with an error, and the second without one. */
async function recordAfter(error: Error): Promise<void> {
  await recordAll({
    sourceDir: join(folder, 'source'),
    recordingsDir: join(folder, 'recordings'),
    command: 'things:record',
    record: (itemDir) => (itemDir.endsWith('a') ? Promise.reject(error) : Promise.resolve('done')),
  });
}

it('goes on with the others when one does not build', async () => {
  await recordAfter(new RunnerError('No semicolon'));
  expect(await readFile(join(folder, 'recordings', 'b.json'), 'utf8')).toBe('"done"\n');
  expect(console.error).toHaveBeenCalledWith('\nNo semicolon');
  expect(process.exitCode).toBe(1);
});

it('stops when something could not be downloaded', async () => {
  await expect(recordAfter(new DownloadError('No network'))).rejects.toThrow('No network');
  await expect(readFile(join(folder, 'recordings', 'b.json'))).rejects.toThrow('ENOENT');
});
