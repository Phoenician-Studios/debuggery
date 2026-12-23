import { describe, expect, it } from 'vitest';
import { recordings } from '../test/recordings.ts';
import { faultLine } from './faultLine.ts';

describe('faultLine', () => {
  it('reads the line from the right file, without its indentation', () => {
    const files = [
      { path: 'cart.js', lines: ['one', 'two'] },
      { path: 'total.js', lines: ['three', '    four'] },
    ];
    expect(faultLine({ files, fault: { file: 'total.js', line: 2 } })).toBe('four');
  });

  it('finds some code for every Level', () => {
    expect(recordings.filter((level) => faultLine(level) === '')).toEqual([]);
  });
});
