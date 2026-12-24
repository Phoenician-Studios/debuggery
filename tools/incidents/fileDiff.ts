import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { FileDiff } from '../../web/src/code/fileDiff.ts';
import { exec } from '../levels/runners/exec.ts';

export interface FolderPair {
  before: string;
  after: string;
}

/**
 * How each file differs between the two folders, leaving out the ones that are the same. A file
 * that's only in the second folder is all new. `context` is how many unchanged lines to keep around
 * each change.
 */
export async function diffFiles(
  { before, after }: FolderPair,
  paths: readonly string[],
  context = 3,
): Promise<FileDiff[]> {
  const diffs = await Promise.all(
    paths.map(async (path) => {
      const old = join(before, path);
      // git diff --no-index compares any two files, inside a repository or not.
      const { output } = await exec(
        'git',
        [
          'diff',
          '--no-index',
          '--no-color',
          `--unified=${context}`,
          existsSync(old) ? old : '/dev/null',
          join(after, path),
        ],
        { cwd: after },
      );
      return { path, lines: diffBody(output) };
    }),
  );
  return diffs.filter(({ lines }) => lines.length > 0);
}

/** The lines of a one-file unified diff after git's header. */
export function diffBody(diff: string): string[] {
  const lines = diff.split('\n');
  const start = lines.findIndex((line) => line.startsWith('@@'));
  return start === -1 ? [] : lines.slice(start).filter((line) => /^[ +\-@]/.test(line));
}
