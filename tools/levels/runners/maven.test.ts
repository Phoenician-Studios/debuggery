import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { mavenRunner, throwIfNotBuilt } from './maven.ts';
import { DownloadError, RunnerError } from './types.ts';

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

describe('throwIfNotBuilt', () => {
  it.each([
    [
      'a parent that did not arrive',
      '[FATAL] Non-resolvable parent POM for com.example:shop:1.0.0: The following artifacts could not be resolved: org.springframework.boot:spring-boot-starter-parent:pom:4.2.1 (absent): Could not transfer artifact org.springframework.boot:spring-boot-starter-parent:pom:4.2.1 from/to central: Connect timed out',
      DownloadError,
    ],
    [
      'a download that failed the last time',
      '[ERROR] org.example:thing:jar:1.0 failed to transfer from https://repo.maven.apache.org/maven2 during a previous attempt.',
      DownloadError,
    ],
    [
      'a dependency that does not exist',
      '[ERROR] Could not resolve dependencies for project com.example:shop:jar:1.0.0: Could not find artifact org.example:thing:jar:9.9 in central',
      RunnerError,
    ],
    ['code that does not compile', '[ERROR] COMPILATION ERROR :', RunnerError],
  ])('throws for %s', (_what, output, expected) => {
    expect(() => throwIfNotBuilt(output)).toThrow(expected);
  });

  it('leaves failing tests alone', () => {
    expect(() =>
      throwIfNotBuilt('[ERROR] Tests run: 3, Failures: 1 <<< FAILURE! expected: <5> but was: <6>'),
    ).not.toThrow();
  });
});
