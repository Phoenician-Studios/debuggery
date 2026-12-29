import { cruise, type ICruiseResult } from 'dependency-cruiser';
import type { ImportRule } from './rules.ts';

/** Tests may import whatever they check. The samples that they read aren't our code. */
const tests = String.raw`\.test\.tsx?$|/test/|/__fixtures__/`;

/** Where our own code is. What's in the content folders, such as a Level's project, has its own rules. */
const ourCode = '^(web|worker|shared|tools)(/|$)';

/** Every import in a project, with the ones that break a rule. Leaves out what's in `ignored`. */
export async function readImports(
  project: string,
  rules: ImportRule[],
  ignored: string[] = [],
): Promise<ICruiseResult> {
  const { output } = await cruise(['.'], {
    baseDir: project,
    validate: true,
    ruleSet: { forbidden: rules },
    includeOnly: { path: ourCode },
    exclude: { path: [tests, ...ignored] },
    doNotFollow: { path: 'node_modules' },
    // Without this, it doesn't see an import that's only for types.
    tsPreCompilationDeps: true,
  });
  if (typeof output === 'string') throw new Error(output);
  return output;
}
