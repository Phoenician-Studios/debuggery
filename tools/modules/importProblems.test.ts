import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { importProblems } from './importProblems.ts';

const projects: string[] = [];
afterEach(async () => {
  for (const project of projects.splice(0)) await rm(project, { recursive: true });
});

/** The problems in a small project with these files, by path. The folders in `tangled` are let off. */
async function problemsIn(files: Record<string, string>, tangled: string[] = []) {
  const project = await mkdtemp(join(tmpdir(), 'debuggery-modules-'));
  projects.push(project);
  for (const [path, code] of Object.entries(files)) {
    await mkdir(join(project, dirname(path)), { recursive: true });
    await writeFile(join(project, path), code);
  }
  return importProblems(project, tangled);
}

describe('the site, the API, the shared code and the tools', () => {
  it.each([
    ['web/src/account/session.ts', 'worker/src/cookies.ts'],
    ['web/src/dsa/catalog.ts', 'tools/dsa/languages.ts'],
    ['worker/src/progress.ts', 'web/src/levels/recording.ts'],
    ['worker/src/feedback.ts', 'tools/leads.ts'],
    ['shared/plays.ts', 'web/src/addresses/route.ts'],
    ['shared/signIn.ts', 'worker/src/provider.ts'],
    ['shared/progress.ts', 'tools/progress-catalog/progressCatalog.ts'],
    ['tools/crashes/locate.ts', 'worker/src/crashStore.ts'],
  ])('refuses an import from %s to %s', async (from, to) => {
    const problems = await problemsIn({
      [from]: `export { thing } from '${relative(dirname(from), to)}';`,
      [to]: `export const thing = 1;`,
    });
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(`${from} imports ${to}\n`);
  });

  it.each([
    ['only for a type', `import type { Cookie } from '../../../worker/src/cookies.ts';`],
    ['for a type, in place', `export type C = import('../../../worker/src/cookies.ts').Cookie;`],
    ['later', `export const load = () => import('../../../worker/src/cookies.ts');`],
  ])('counts an import that comes %s', async (_when, code) => {
    const problems = await problemsIn({
      'web/src/account/session.ts': code,
      'worker/src/cookies.ts': `export type Cookie = 'session';`,
    });
    expect(problems).toHaveLength(1);
  });

  it('lets a test import what it needs', async () => {
    const problems = await problemsIn({
      'web/src/test/allIds.ts': `import '../../../tools/leads.ts';`,
      'web/src/dsa/catalog.test.ts': `import '../../../tools/leads.ts';`,
      'worker/test/crashes.ts': `import '../../web/src/random.ts';`,
      'web/src/random.ts': '',
      'tools/leads.ts': '',
    });
    expect(problems).toEqual([]);
  });

  it('lets everything use the shared code, and the tools use the site', async () => {
    const problems = await problemsIn({
      'web/src/play-counts/countPlay.ts': `import '../../../shared/plays.ts';`,
      'worker/src/plays.ts': `import '../../shared/plays.ts';`,
      'tools/levels/spec.ts': `import '../../web/src/concepts/concepts.ts';`,
      'web/src/concepts/concepts.ts': '',
      'shared/plays.ts': '',
    });
    expect(problems).toEqual([]);
  });
});

describe('files that import each other', () => {
  it('are refused, and named once for the whole circle', async () => {
    const problems = await problemsIn({
      'web/src/dsa/topic.ts': `import './order.ts';`,
      'web/src/dsa/order.ts': `import './catalog.ts';`,
      'web/src/dsa/catalog.ts': `import './topic.ts';`,
    });
    expect(problems).toEqual([
      expect.stringContaining(
        'web/src/dsa/catalog.ts → web/src/dsa/topic.ts → web/src/dsa/order.ts → web/src/dsa/catalog.ts',
      ),
    ]);
  });

  it('are fine when one of them only needs a type', async () => {
    const problems = await problemsIn({
      'web/src/incidents/scoring.ts': `import type { Move } from './investigation.ts';`,
      'web/src/incidents/investigation.ts': `import { score } from './scoring.ts';`,
    });
    expect(problems).toEqual([]);
  });
});

it('leaves the projects in Levels, incidents and reviews alone', async () => {
  const problems = await problemsIn({
    'levels/two-carts/project/cart.ts': `import './prices.ts';`,
    'levels/two-carts/project/prices.ts': `import './cart.ts';`,
  });
  expect(problems).toEqual([]);
});

describe('folders that import each other', () => {
  const circle = {
    'web/src/reviews/ReviewScreen.tsx': `import '../lessons/LessonLinks.tsx';`,
    'web/src/reviews/catalog.ts': '',
    'web/src/lessons/LessonLinks.tsx': `import '../learn/depth.ts';`,
    'web/src/learn/depth.ts': '',
    'web/src/learn/LearnScreen.tsx': `import type { Review } from '../reviews/catalog.ts';`,
  };

  it('are refused, with the files that tie them together', async () => {
    expect(await problemsIn(circle)).toEqual([
      expect.stringContaining(`These folders import each other: learn → reviews → lessons → learn
  web/src/learn/LearnScreen.tsx imports web/src/reviews/catalog.ts
  web/src/reviews/ReviewScreen.tsx imports web/src/lessons/LessonLinks.tsx
  web/src/lessons/LessonLinks.tsx imports web/src/learn/depth.ts`),
    ]);
  });

  it('are refused when the import leads to a folder inside another', async () => {
    const problems = await problemsIn({
      'web/src/lessons/LessonPage.tsx': `import '../experiments/loadExperiments.ts';`,
      'web/src/experiments/loadExperiments.ts': `import './retry-storm/storm.ts';`,
      'web/src/experiments/retry-storm/storm.ts': `import '../../blueprints/engine/station.ts';`,
      'web/src/blueprints/engine/station.ts': '',
      'web/src/blueprints/lab/LabPage.tsx': `import '../../lessons/LessonPage.tsx';`,
    });
    expect(problems).toEqual([
      expect.stringContaining(
        'These folders import each other: blueprints → lessons → experiments → blueprints',
      ),
    ]);
  });

  it('are let off while all of them are on the list', async () => {
    expect(await problemsIn(circle, ['learn', 'lessons', 'reviews'])).toEqual([]);
    expect(await problemsIn(circle, ['learn', 'lessons'])).toHaveLength(1);
  });

  it('have to come off the list once they’re out of the circle', async () => {
    const problems = await problemsIn(circle, ['dsa', 'learn', 'lessons', 'reviews']);
    expect(problems).toEqual([expect.stringMatching(/^dsa is in no circle any more/)]);
  });
});

describe('files of the site outside every folder', () => {
  it('import no folder, because every folder may import them', async () => {
    const problems = await problemsIn({
      'web/src/useClock.ts': `import './settings/settings.ts';`,
      'web/src/settings/settings.ts': '',
    });
    expect(problems).toEqual([
      expect.stringContaining('web/src/useClock.ts imports web/src/settings/settings.ts'),
    ]);
  });

  it('put the site together in App.tsx, which no folder imports', async () => {
    const problems = await problemsIn({
      'web/src/App.tsx': `import './settings/settings.ts'; import './menu/SiteHeader.tsx';`,
      'web/src/settings/settings.ts': '',
      'web/src/menu/SiteHeader.tsx': `import type { App } from '../App.tsx';`,
    });
    expect(problems).toEqual([
      expect.stringContaining('web/src/menu/SiteHeader.tsx imports web/src/App.tsx'),
    ]);
  });
});
