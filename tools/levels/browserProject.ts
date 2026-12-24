import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { LevelProject } from '../../web/src/levels/recording.ts';
import { listFiles } from './files.ts';
import { stripMarkers } from './markers.ts';
import type { LevelSpec } from './spec.ts';

const isSource = (path: string) => /\.[jt]s$/.test(path);
const isTest = (path: string) => /\.test\.[jt]s$/.test(path);

/** Whether players can write their own fix for this Level and test it in the browser. */
export function runsInBrowser(spec: Pick<LevelSpec, 'language' | 'runsInBrowser'>): boolean {
  return ['javascript', 'typescript'].includes(spec.language) && spec.runsInBrowser !== false;
}

/**
 * The Level's code without markers, plus its Visible and Hidden tests, for the browser's
 * Runner. Hidden tests sit beside the project's own files, as they do when CI runs them.
 */
export async function browserProject(levelDir: string): Promise<LevelProject> {
  const files: Record<string, string> = {};
  const read = async (folder: string) => {
    const paths = existsSync(folder) ? (await listFiles(folder)).filter(isSource) : [];
    for (const path of paths)
      files[path] = stripMarkers(await readFile(join(folder, path), 'utf8'));
    return paths.filter(isTest);
  };
  const visibleTests = await read(join(levelDir, 'project'));
  const hiddenTests = await read(join(levelDir, 'hidden'));
  return { files, visibleTests, hiddenTests };
}
