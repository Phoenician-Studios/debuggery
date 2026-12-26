import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkIds } from './checks.ts';
import {
  markerName,
  parseTree,
  planChecks,
  provesAPass,
  type ArtifactList,
  type TreeFile,
} from './passedBefore.ts';

const lesson: TreeFile = { path: 'lessons/closures/lesson.md', contents: '100644 blob aaa' };
const level: TreeFile = { path: 'levels/cart/level.json', contents: '100644 blob bbb' };
const readme: TreeFile = { path: 'README.md', contents: '100644 blob ccc' };
const files = [readme, level, lesson];

const ourRun = { repository_id: 1, head_repository_id: 1 };
const ourPass: ArtifactList = { artifacts: [{ expired: false, workflow_run: ourRun }] };
const nothing: ArtifactList = { artifacts: [] };

describe('parseTree', () => {
  it('reads paths with spaces, and an empty tree', () => {
    expect(parseTree('100644 blob aaa\ta b.md\u0000100755 blob bbb\tc.sh\0')).toEqual([
      { path: 'a b.md', contents: '100644 blob aaa' },
      { path: 'c.sh', contents: '100755 blob bbb' },
    ]);
    expect(parseTree('')).toEqual([]);
  });
});

describe('markerName', () => {
  const name = markerName('levels', files);

  it('stays the same when a file changes that the check does not read', () => {
    const edited = [{ ...readme, contents: '100644 blob ddd' }, level];
    expect(markerName('levels', edited)).toBe(name);
  });

  it.each<[string, TreeFile[]]>([
    ['is edited', [{ ...level, contents: '100644 blob ddd' }]],
    ['is renamed', [{ ...level, path: 'levels/basket/level.json' }]],
    ['is added', [level, { ...level, path: 'levels/cart/hints.json' }]],
    ['is removed', []],
  ])('changes when a file that the check reads %s', (_, after) => {
    expect(markerName('levels', after)).not.toBe(name);
  });

  it('differs between checks that read the same files', () => {
    expect(markerName('tests', files)).not.toBe(markerName('browser', files));
  });
});

describe('provesAPass', () => {
  it.each<[string, ArtifactList, boolean]>([
    ['a run of our own', ourPass, true],
    ['no run', nothing, false],
    ['an expired artifact', { artifacts: [{ expired: true, workflow_run: ourRun }] }, false],
    [
      'a fork',
      { artifacts: [{ expired: false, workflow_run: { ...ourRun, head_repository_id: 2 } }] },
      false,
    ],
    ['a run that GitHub says nothing about', { artifacts: [{ expired: false }] }, false],
    ['a run with no repo', { artifacts: [{ expired: false, workflow_run: {} }] }, false],
  ])('answers for %s', (_, list, expected) => {
    expect(provesAPass(list)).toBe(expected);
  });
});

describe('planChecks', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockReturnValue();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('skips only what passed on the same files', async () => {
    const levelsMarker = markerName('levels', files);
    const plan = await planChecks(files, async (name) =>
      name === levelsMarker ? ourPass : nothing,
    );
    expect(plan.passed).toEqual(['levels']);
    expect(plan.markers.levels).toBe(levelsMarker);
    expect(Object.keys(plan.markers)).toEqual(checkIds);
  });

  it('runs a check that could not be looked up', async () => {
    const plan = await planChecks(files, () => Promise.reject(new Error('GitHub answered 500')));
    expect(plan.passed).toEqual([]);
  });
});
