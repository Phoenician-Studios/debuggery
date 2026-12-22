import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { listFiles } from '../levels/files.ts';

/** Files in the attempt that are new or differ from the original project, as relative paths. */
export async function findChangedFiles(originalDir: string, attemptDir: string): Promise<string[]> {
  const changed: string[] = [];
  for (const path of await listFiles(attemptDir)) {
    const originalPath = join(originalDir, path);
    if (!existsSync(originalPath)) {
      changed.push(path);
      continue;
    }
    const [original, attempt] = await Promise.all([
      readFile(originalPath),
      readFile(join(attemptDir, path)),
    ]);
    if (!original.equals(attempt)) changed.push(path);
  }
  return changed;
}
