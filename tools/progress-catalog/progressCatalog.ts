import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import type { ProgressCatalog } from '../../shared/progress.ts';
import { chartedGalaxies } from '../../web/src/galaxy/galaxies.ts';

/**
 * Lists every Level, Galaxy and Problem in the repo, so the API knows which ids are real.
 * Incidents keep a best score like Levels do, so their ids are among `levels`.
 */
export function progressCatalog(repoRoot: string): ProgressCatalog {
  const problemsFolder = path.join(repoRoot, 'problems');
  return {
    levels: ['levels', 'incidents'].flatMap((kind) =>
      readdirSync(path.join(repoRoot, 'web/src', kind, 'recordings'))
        .filter((file) => file.endsWith('.json'))
        .map((file) => path.basename(file, '.json')),
    ),
    galaxies: chartedGalaxies.map(({ id }) => id),
    problems: readdirSync(problemsFolder).filter((name) =>
      existsSync(path.join(problemsFolder, name, 'problem.json')),
    ),
  };
}
