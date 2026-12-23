import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { listFiles } from '../../../tools/levels/files.ts';
import { recordings } from '../test/recordings.ts';
import { allPassed, type Project } from './project.ts';
import { runInPlace } from './runInPlace.ts';

/** Changes the time zone through process.env.TZ, which a browser has no way to do. */
const needsNode = ['delivery-date-utc'];

const playable = recordings.filter(
  ({ id, language }) => language !== 'java' && !needsNode.includes(id),
);

async function readSources(...folders: string[]): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const folder of folders.filter((each) => existsSync(each))) {
    for (const path of await listFiles(folder)) {
      if (/\.[jt]s$/.test(path)) files[path] = await readFile(join(folder, path), 'utf8');
    }
  }
  return files;
}

async function projectFrom(...folders: string[]): Promise<Project> {
  const files = await readSources(...folders);
  return { files, entries: Object.keys(files).filter((path) => /\.test\.[jt]s$/.test(path)) };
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

describe('Bug Hunt Levels in the browser runner', () => {
  it.each(playable.map((level) => [level.id, level] as const))(
    'agrees with Node about %s',
    async (id, level) => {
      const folder = join('levels', id);
      const rightFix = level.fixes.find((fix) => fix.correct)?.id ?? '';
      const project = join(folder, 'project');
      const hidden = join(folder, 'hidden');

      const buggy = await runInPlace(await projectFrom(project));
      expect(buggy.tests).not.toEqual([]);
      expect(allPassed(buggy)).toBe(false);

      const fixed = await runInPlace(
        await projectFrom(project, join(folder, 'fixes', rightFix), hidden),
      );
      expect(fixed.tests.filter((test) => !test.passed)).toEqual([]);
      expect(allPassed(fixed)).toBe(true);
    },
  );
});
