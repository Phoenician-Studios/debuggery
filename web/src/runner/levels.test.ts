import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { hiddenTestsFor, judgeWrittenFix, visibleTestsFor } from '../bug-hunt/writtenFix.ts';
import type { Recording } from '../levels/recording.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { allPassed } from './project.ts';
import { runInPlace } from './runInPlace.ts';

const playable = recordings.filter(({ project }) => project);

/** The files that a Fix option replaces, by their path in the project. */
async function filesOfFix(levelId: string, fixId: string): Promise<Record<string, string>> {
  const folder = join('levels', levelId, 'fixes', fixId);
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const paths = entries
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name));
  return Object.fromEntries(
    await Promise.all(
      paths.map(async (path) => [relative(folder, path), await readFile(path, 'utf8')] as const),
    ),
  );
}

/** What the browser says about a Level with one of its Fix options typed in by the player. */
async function judgeFixOption(level: Recording, fixId: string) {
  const shipped = required(level.project, `${level.id}'s project`);
  const files = { ...shipped.files, ...(await filesOfFix(level.id, fixId)) };
  const project = { ...shipped, files };
  const file = level.fault.file;
  const fix = { project, file, code: required(files[file], file) };
  const visible = await runInPlace(visibleTestsFor(fix));
  const hidden = await runInPlace(hiddenTestsFor(fix));
  return judgeWrittenFix(visible, hidden);
}

// A buggy Level may drop a promise that later rejects. That's the Level's bug, not this test's.
const vitestListeners = process.listeners('unhandledRejection');
const ignore = () => undefined;
beforeAll(() => {
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', ignore);
});
afterAll(() => {
  process.off('unhandledRejection', ignore);
  for (const listener of vitestListeners) process.on('unhandledRejection', listener);
});

it('ships a project to the browser for every JavaScript and TypeScript Level that can run there', () => {
  const left = recordings.filter(
    ({ language, project }) => ['javascript', 'typescript'].includes(language) && !project,
  );
  // One changes the time zone through process.env.TZ, which a browser has no way to do.
  // The other is written in React, and the Runner has no page to render on.
  expect(left.map(({ id }) => id).toSorted()).toEqual(['delivery-date-utc', 'price-from-before']);
});

describe('Bug Hunt Levels in the browser runner', () => {
  it.each(playable.map((level) => [level.id, level] as const))(
    'agrees with Node about %s',
    async (_id, level) => {
      const project = required(level.project, 'a project');
      const buggy = await runInPlace({ files: project.files, entries: project.visibleTests });
      expect(buggy.tests).not.toEqual([]);
      expect(allPassed(buggy)).toBe(false);

      for (const fix of level.fixes) {
        const verdict = await judgeFixOption(level, fix.id);
        expect({ fix: fix.id, fixed: verdict === 'fixed' }).toEqual({
          fix: fix.id,
          fixed: fix.correct,
        });
      }
    },
  );
});
