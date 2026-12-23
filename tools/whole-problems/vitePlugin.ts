import path from 'node:path';
import type { Plugin } from 'vite';
import { problemFiles, readProblem } from './readProblem.ts';

const suffix = 'problem.json?whole';

/** Turns `problem.json?whole` into the whole Problem, so opening one is a single download. */
export function wholeProblems(): Plugin {
  return {
    name: 'whole-problems',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith(suffix)) return undefined;
      const folder = path.dirname(id);
      for (const name of problemFiles) this.addWatchFile(path.join(folder, name));
      return { code: `export default ${JSON.stringify(readProblem(folder))};`, moduleType: 'js' };
    },
  };
}
