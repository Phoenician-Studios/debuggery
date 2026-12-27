import { join } from 'node:path';

/**
 * TypeScript 7, which has no compiler API the way 6 did. The site still needs that API to check
 * code in the browser, so the repo has both, and this one goes by another name.
 */
export const latestTsc = join(process.cwd(), 'node_modules/typescript-latest/bin/tsc');
