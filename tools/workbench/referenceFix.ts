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
  return diffOverlay(originalDir, join(levelDir, 'fixes', correctFix.id));
}

/**
 * A unified diff of every file in overlayDir against the file at the same path in
 * originalDir, such as a Round's solution against the player's untouched copy.
 */
export async function diffOverlay(originalDir: string, overlayDir: string): Promise<string> {
  const diffs: string[] = [];
  for (const path of await listFiles(overlayDir)) {
    // git diff --no-index compares any two files, inside a repository or not.
    const { output } = await exec(
      'git',
      ['diff', '--no-index', '--no-color', join(originalDir, path), join(overlayDir, path)],
      { cwd: overlayDir },
    );
    // git labels the files a/<full path> and b/<full path>; keep only the project-relative part.
    diffs.push(output.replaceAll(originalDir, '').replaceAll(overlayDir, ''));
  }
  return diffs.join('\n');
}
