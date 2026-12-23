import { describe, expect, it } from 'vitest';
import { changedLines, withoutSharedIndent } from './changedLines.ts';

const original = ['function total(xs) {', '  let sum = 0;', '  return xs[0];', '}'].join('\n');

describe('changedLines', () => {
  it('keeps only the lines that changed', () => {
    const edited = original.replace('xs[0]', 'sum');
    expect(changedLines(original, edited)).toEqual({ firstLine: 3, lines: ['  return sum;'] });
  });

  it('includes added lines', () => {
    const edited = original.replace('  return', '  for (const x of xs) sum += x;\n  return');
    expect(changedLines(original, edited)).toEqual({
      firstLine: 3,
      lines: ['  for (const x of xs) sum += x;'],
    });
  });

  it('reports a deletion as no lines at the place it happened', () => {
    const edited = original.replace('  let sum = 0;\n', '');
    expect(changedLines(original, edited)).toEqual({ firstLine: 2, lines: [] });
  });

  it('spans from the first change to the last', () => {
    const edited = original.replace('sum = 0', 'sum = 1').replace('xs[0]', 'sum');
    expect(changedLines(original, edited)?.lines).toEqual(['  let sum = 1;', '  return sum;']);
  });

  it('ignores a trailing newline and is null when nothing changed', () => {
    expect(changedLines(original, `${original}\n`)).toBeNull();
    expect(changedLines(original, original)).toBeNull();
  });

  it('copes with a line repeated where the change is', () => {
    expect(changedLines('a\nb\nb\nc', 'a\nb\nc')).toEqual({ firstLine: 3, lines: [] });
  });
});

describe('withoutSharedIndent', () => {
  it('removes only the indent every line has, ignoring blank lines', () => {
    expect(withoutSharedIndent(['    if (x) {', '', '      go();', '    }'])).toEqual([
      'if (x) {',
      '',
      '  go();',
      '}',
    ]);
  });

  it('leaves lines alone when one starts at the margin', () => {
    expect(withoutSharedIndent(['a', '  b'])).toEqual(['a', '  b']);
    expect(withoutSharedIndent([])).toEqual([]);
  });
});
