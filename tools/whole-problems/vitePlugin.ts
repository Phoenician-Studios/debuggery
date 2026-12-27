import { existsSync } from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import { notesFor, readOtherSolution } from './readOtherSolution.ts';
import { problemFilesIn, readProblem } from './readProblem.ts';

const wholeProblem = 'problem.json?whole';
const otherSolution = '?solution';

/**
 * Turns `problem.json?whole` into the whole Problem, so opening one is a single download, and
 * `Solution.java?solution` into that solution with its notes, which the player may never open.
 */
export function wholeProblems(): Plugin {
  return {
    name: 'whole-problems',
    enforce: 'pre',
    load(id) {
      if (id.endsWith(wholeProblem)) {
        const folder = path.dirname(id);
        for (const name of problemFilesIn(folder)) this.addWatchFile(path.join(folder, name));
        return asModule(readProblem(folder));
      }
      if (id.endsWith(otherSolution)) {
        const file = id.slice(0, -otherSolution.length);
        for (const read of [file, notesFor(file)]) if (existsSync(read)) this.addWatchFile(read);
        return asModule(readOtherSolution(file));
      }
      return undefined;
    },
  };
}

const asModule = (content: unknown) => ({
  code: `export default ${JSON.stringify(content)};`,
  moduleType: 'js',
});
