import { describe, expect, it } from 'vitest';
import { difference } from './example.ts';

describe('difference', () => {
  it('finds none when only trailing space differs', () => {
    expect(difference('sorting-1', 'one \ntwo\n\n', 'one\ntwo')).toEqual([]);
  });

  it.each([
    ['another line', 'one\ntwo', 'one'],
    ['another indent', '  one', 'one'],
    ['no output at all', '', 'one'],
  ])('reports %s', (_name, printed, shown) => {
    expect(difference('sorting-1', printed, shown)).toEqual([
      expect.stringMatching(/^sorting-1 printed:/),
    ]);
  });
});
