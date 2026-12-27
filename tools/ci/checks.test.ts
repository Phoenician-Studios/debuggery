import { existsSync, globSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkIds, isCovered, narrowChecks, reads, type CheckId } from './checks.ts';

/** The checks that a change to this file sets off. */
const setOffBy = (file: string) => checkIds.filter((check) => reads(check, file)).sort();

describe('reads', () => {
  it.each<[string, CheckId[]]>([
    ['README.md', []],
    ['docs/adr/0001-levels-run-in-ci-not-the-browser.md', []],
    ['browser-tests/map.spec.ts', ['browser']],
    ['worker/test/health.test.ts', ['tests']],
    ['worker/src/index.ts', ['browser', 'tests']],
    ['web/src/App.tsx', ['browser', 'tests']],
    ['web/src/App.test.tsx', ['tests']],
    ['lessons/closures/lesson.md', ['browser', 'lessons', 'tests']],
    ['problems/debounce/solution.ts', ['browser', 'lessons', 'problems', 'tests']],
    ['problems/debounce/hidden.test.ts', ['browser', 'lessons', 'problems', 'tests']],
    ['problems/debounce/java/Solution.java', ['browser', 'lessons', 'problems', 'tests']],
    ['shared/plays.test.ts', ['tests']],
    ['levels/cart/project/Cart.java', ['browser', 'levels', 'tests']],
    ['rounds/season-planner/round.json', ['levels', 'tests']],
    ['a-new-folder/file.ts', ['browser', 'tests']],
  ])('knows what %s sets off', (file, checks) => {
    expect(setOffBy(file)).toEqual(checks);
  });

  it.each(['pnpm-lock.yaml', '.github/workflows/ci.yml', 'tools/ci/checks.ts'])(
    'runs everything after a change to %s',
    (file) => {
      expect(setOffBy(file)).toEqual([...checkIds].sort());
    },
  );
});

describe('isCovered', () => {
  it('takes a folder with everything in it, and a file by its whole name', () => {
    expect(isCovered('levels/cart/level.json', ['levels/'])).toBe(true);
    expect(isCovered('levels-old/level.json', ['levels/'])).toBe(false);
    expect(isCovered('tools/leads.ts', ['tools/leads.ts'])).toBe(true);
    expect(isCovered('tools/leads.ts.bak', ['tools/leads.ts'])).toBe(false);
  });
});

/** The files that a script imports, and that those import. */
function importsOf(script: string, found = new Set<string>()): Set<string> {
  if (found.has(script)) return found;
  found.add(script);
  const code = readFileSync(script, 'utf8');
  for (const [, path = ''] of code.matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    const file = join(dirname(script), path);
    if (existsSync(file)) importsOf(file, found);
  }
  return found;
}

describe.each(Object.entries(narrowChecks))(
  'the files that %s reads',
  (check, { scripts, reads: entries }) => {
    it('include everything its scripts import', () => {
      const imported = scripts.flatMap((script) => [...importsOf(script)]);
      expect(imported.length).toBeGreaterThan(scripts.length);
      expect(imported.filter((file) => !reads(check as CheckId, file))).toEqual([]);
    });

    it('all exist', () => {
      expect(entries.filter((entry) => globSync(entry).length === 0)).toEqual([]);
    });
  },
);
