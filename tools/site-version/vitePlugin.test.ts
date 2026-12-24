import { expect, it } from 'vitest';
import { siteVersionSchema } from '../../shared/crashes.ts';
import { versionOf } from './vitePlugin.ts';

it.each([
  ['508654d0a1b2c3d4e5f60718293a4b5c6d7e8f90', '508654d0a1b2'],
  [undefined, 'local'],
  ['', 'local'],
])('names a build of %s %s, which the API accepts', (commit, version) => {
  expect(versionOf(commit)).toBe(version);
  expect(siteVersionSchema.safeParse(version).success).toBe(true);
});
