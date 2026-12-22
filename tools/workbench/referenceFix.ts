import { join } from 'node:path';
import { listFiles } from '../levels/files.ts';
import { exec } from '../levels/runners/exec.ts';
import type { LevelSpec } from '../levels/spec.ts';

export interface ReferenceFixInput {
  levelDir: string;
  spec: LevelSpec;
  /** The untouched project from the Workbench session, markers already stripped. */
  originalDir: string;
}

/** The correct Fix option as a unified diff against the original project. */
export async function referenceFixDiff({
  levelDir,
  spec,
  originalDir,
}: ReferenceFixInput): Promise<string> {
  const correctFix = spec.fixes.find((fix) => fix.correct);
  if (!correctFix) return '';
  const fixDir = join(levelDir, 'fixes', correctFix.id);
  const diffs: string[] = [];
  for (const path of await listFiles(fixDir)) {
    // git diff --no-index compares any two files, inside a repository or not.
    const { output } = await exec(
      'git',
      ['diff', '--no-index', '--no-color', join(originalDir, path), join(fixDir, path)],
      { cwd: levelDir },
    );
    // git labels the files a/<full path> and b/<full path>; keep only the project-relative part.
    diffs.push(output.replaceAll(originalDir, '').replaceAll(fixDir, ''));
  }
  return diffs.join('\n');
}
