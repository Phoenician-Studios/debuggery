import { describe, expect, it } from 'vitest';
import { isRelease } from './version.ts';

describe('isRelease', () => {
  it.each([
    ['Version 7.1.2', '7.1', true],
    ['Python 3.15.3', '3.15', true],
    ['openjdk 27 2026-09-15\nOpenJDK Runtime Environment', '27', true],
    ['openjdk 27.0.1.1 2026-11-17', '27', true],
    ['Picked up JAVA_TOOL_OPTIONS: -Dport=8080\nopenjdk 21.0.13 2026-11-17', '27', false],
    ['Python 3.13.18', '3.15', false],
    ['Python 3.1.5', '3.15', false],
    ['command not found', '27', false],
  ])('%s, asked for %s: %s', (printed, release, expected) => {
    expect(isRelease(printed, release)).toBe(expected);
  });
});
