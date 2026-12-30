/**
 * Which files each check reads. A check that passed once is skipped for as long as these files stay
 * the same, so a file that is missing here would let a broken change through. When in doubt, add it.
 */
export type CheckId = 'tests' | 'problems' | 'lessons' | 'levels' | 'browser';

/** Files that change how every check runs. */
const everyCheck = [
  '.github/workflows/ci.yml',
  '.nvmrc',
  'package.json',
  'pnpm-lock.yaml',
  'tools/ci/',
  'tsconfig.json',
];

/** What a check runs, and the folders and files that it reads. */
interface NarrowCheck {
  scripts: string[];
  reads: string[];
}

/**
 * These checks run code outside the site, and read little of it. The test beside this file follows
 * the imports of `scripts`, and fails when one leads to a file that `reads` doesn't cover.
 */
export const narrowChecks: Record<'problems' | 'lessons' | 'levels', NarrowCheck> = {
  problems: {
    scripts: ['tools/problems/check.ts'],
    reads: [
      'problems/',
      'tools/levels/',
      'tools/problems/',
      'tools/whole-problems/readProblem.ts',
      'web/src/catalog/problemSpec.ts',
      'web/src/code/coloredLine.ts',
      'web/src/code/languages.ts',
      'web/src/concepts/',
      'web/src/difficulty/',
      'web/src/languages/',
      'web/src/patterns/',
      'web/src/problems/',
      'web/src/runner/',
      'web/src/schemas.ts',
    ],
  },
  lessons: {
    scripts: ['tools/lessons/check.ts', 'tools/dsa/check.ts', 'tools/problems/solutions/check.ts'],
    reads: [
      'dsa/',
      'lessons/',
      'problems/',
      'tools/dsa/',
      'tools/lessons/',
      'tools/levels/',
      'tools/problems/',
      'tools/whole-problems/readProblem.ts',
      'web/src/catalog/lessonSpec.ts',
      'web/src/catalog/problemSpec.ts',
      'web/src/catalog/topicSpec.ts',
      'web/src/code/',
      'web/src/concepts/',
      'web/src/contents/',
      'web/src/difficulty/',
      'web/src/dsa/',
      'web/src/explain-it/',
      'web/src/languages/',
      'web/src/lessons/',
      'web/src/patterns/',
      'web/src/problems/otherSolution.ts',
      'web/src/problems/problem.ts',
      'web/src/runner/',
      'web/src/schemas.ts',
      'web/src/subjects/',
    ],
  },
  levels: {
    scripts: [
      'tools/levels/record.ts',
      'tools/rounds/check.ts',
      'tools/incidents/record.ts',
      'tools/reviews/record.ts',
    ],
    reads: [
      'incidents/',
      'levels/',
      'reviews/',
      'rounds/',
      'tools/incidents/',
      'tools/leads.ts',
      'tools/levels/',
      'tools/recordAll.ts',
      'tools/reviews/',
      'tools/rounds/',
      'web/src/catalog/incidentRecording.ts',
      'web/src/catalog/reviewRecording.ts',
      'web/src/code/',
      'web/src/concepts/',
      'web/src/difficulty/',
      'web/src/incidents/',
      'web/src/levels/',
      'web/src/patterns/',
      'web/src/reviews/',
      'web/src/schemas.ts',
    ],
  },
};

/** The unit tests and the browser tests read almost everything, so these list what they don't. */
const isAboutTheProject = (file: string) => file.startsWith('docs/') || /^[^/]+\.md$/.test(file);
/** Only the site's own. The tests in a Problem or a Level are part of what the site shows and runs. */
const isUnitTest = (file: string) =>
  file.startsWith('worker/test/') || /^(web\/src|tools|shared)\/.*\.test\.tsx?$/.test(file);

const readsNarrowly =
  ({ reads }: NarrowCheck) =>
  (file: string) =>
    isCovered(file, reads);

const readsFile: Record<CheckId, (file: string) => boolean> = {
  tests: (file) => !isAboutTheProject(file) && !file.startsWith('browser-tests/'),
  browser: (file) => !isAboutTheProject(file) && !isUnitTest(file) && !file.startsWith('rounds/'),
  problems: readsNarrowly(narrowChecks.problems),
  lessons: readsNarrowly(narrowChecks.lessons),
  levels: readsNarrowly(narrowChecks.levels),
};

export const checkIds = Object.keys(readsFile) as CheckId[];

/** Whether a check has to run again when this file changes. */
export function reads(check: CheckId, file: string): boolean {
  return isCovered(file, everyCheck) || readsFile[check](file);
}

/** An entry that ends in a slash covers a folder. Any other covers one file. */
export function isCovered(file: string, entries: string[]): boolean {
  return entries.some((entry) => (entry.endsWith('/') ? file.startsWith(entry) : file === entry));
}
