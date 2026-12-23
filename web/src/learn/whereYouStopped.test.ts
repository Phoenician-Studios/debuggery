import { describe, expect, it } from 'vitest';
import { lessonsIn } from '../lessons/catalog.ts';
import { whereYouStopped } from './whereYouStopped.ts';

const java = lessonsIn('java').map(({ id }) => id);
const react = lessonsIn('react').map(({ id }) => id);
const [firstJava = '', secondJava = ''] = java;
const [firstReact = ''] = react;

describe('whereYouStopped', () => {
  it('has nothing to say before anything is read', () => {
    expect(whereYouStopped([])).toBeUndefined();
    expect(whereYouStopped(['a-lesson-that-was-removed'])).toBeUndefined();
  });

  it('follows the lesson that was read last, in its own track', () => {
    expect(whereYouStopped([firstJava, firstReact])?.id).toBe(react[1]);
    expect(whereYouStopped([firstReact, firstJava])?.id).toBe(java[1]);
  });

  it('skips lessons that are already read', () => {
    expect(whereYouStopped([secondJava, firstJava])?.id).toBe(java[2]);
  });

  it('goes back to skipped lessons at the end of a track, and stops when all are read', () => {
    expect(whereYouStopped([...java.slice(0, 2), ...java.slice(3)])?.id).toBe(java[2]);
    expect(whereYouStopped(java)).toBeUndefined();
  });
});
