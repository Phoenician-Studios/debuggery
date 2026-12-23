import { describe, expect, it } from 'vitest';
import { recordings } from '../test/recordings.ts';
import { coloredFaultLine, faultLine } from './faultLine.ts';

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

describe('coloredFaultLine', () => {
  it('has the same code as the plain line, for every Level', () => {
    for (const level of recordings) {
      const code = coloredFaultLine(level)?.map(([text]) => text);
      expect(code?.join('')).toBe(faultLine(level));
    }
  });

  it('is left out when the Recording has no colors', () => {
    const files = [{ path: 'total.js', lines: ['one'] }];
    expect(coloredFaultLine({ files, fault: { file: 'total.js', line: 1 } })).toBeUndefined();
  });
});
