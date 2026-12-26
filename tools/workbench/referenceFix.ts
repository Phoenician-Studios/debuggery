import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { diffFiles } from '../incidents/fileDiff.ts';
import { listFiles } from '../levels/files.ts';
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
 * A file that's only in overlayDir is all new.
 */
export async function diffOverlay(originalDir: string, overlayDir: string): Promise<string> {
  const folders = { before: originalDir, after: overlayDir };
  const diffs = await diffFiles(folders, await listFiles(overlayDir));
  return diffs
    .map(({ path, lines }) => {
      const old = existsSync(join(originalDir, path)) ? `a/${path}` : '/dev/null';
      return [`--- ${old}`, `+++ b/${path}`, ...lines, ''].join('\n');
    })
    .join('\n');
}
