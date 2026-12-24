import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { mavenRunner } from './maven.ts';

describe('mavenRunner.probeCall', () => {
  it('records the value inside a try, so a throwing expression is recorded, not raised', () => {
    const call = mavenRunner.probeCall('name-length', 'name.length()');
    expect(call).toBe(
      'try { dev.debuggery.probe.Probe.hit("name-length", name.length()); } ' +
        'catch (RuntimeException debuggeryProbeError) { ' +
        'dev.debuggery.probe.Probe.threw("name-length", debuggeryProbeError); }',
    );
  });
});

describe('mavenRunner.supportDirs', () => {
  const project = (levelId: string) =>
    fileURLToPath(new URL(`../../../levels/${levelId}/project`, import.meta.url));

  it('adds the database helpers to a project that uses JPA', async () => {
    const dirs = await mavenRunner.supportDirs(project('transactional-self-call'));
    expect(dirs.map((dir) => dir.split('/').at(-2))).toEqual(['java', 'java-jpa']);
  });

  it('leaves them out of a project without JPA, where they would not compile', async () => {
    const dirs = await mavenRunner.supportDirs(project('leftover-company'));
    expect(dirs.map((dir) => dir.split('/').at(-2))).toEqual(['java']);
  });
});
