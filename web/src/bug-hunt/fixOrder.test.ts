import { describe, expect, it } from 'vitest';
import { recordings } from '../test/recordings.ts';
import { shuffleFixes } from './fixOrder.ts';
import { required } from '../test/required.ts';

describe('shuffleFixes', () => {
  it('gives the same order every time for a Level', () => {
    const level = required(recordings[0], 'at least one Level');
    expect(shuffleFixes(level.fixes, level.id)).toEqual(shuffleFixes(level.fixes, level.id));
  });

  it('keeps every option', () => {
    for (const level of recordings) {
      const ids = shuffleFixes(level.fixes, level.id).map((fix) => fix.id);
      expect([...ids].sort()).toEqual(level.fixes.map((fix) => fix.id).sort());
    }
  });

  it("doesn't put the correct fix first in every Level", () => {
    const correctFirst = recordings.filter(
      (level) => shuffleFixes(level.fixes, level.id)[0]?.correct,
    );
    expect(correctFirst.length).toBeLessThan(recordings.length);
  });
});
