import { describe, expect, it } from 'vitest';
import { colorCode } from '../editor/colorCode.ts';
import { splitImports } from './imports.ts';

const java = (code: string) => colorCode(code, 'java');

describe('splitImports', () => {
  it('cuts after the last import and the empty line below it', () => {
    const file = [
      'import static java.lang.Math.max;',
      '',
      'import java.util.List;',
      'import java.util.Map;',
      '',
      'class Trails {}',
    ].join('\n');
    expect(splitImports(java(file))).toEqual({
      imports: java(file).slice(0, 4),
      importCount: 3,
      code: java('class Trails {}'),
      linesBeforeCode: 5,
    });
  });

  it('keeps a file without imports whole', () => {
    const lines = java('\nclass Trails {}');
    expect(splitImports(lines)).toEqual({
      imports: [],
      importCount: 0,
      code: lines,
      linesBeforeCode: 0,
    });
  });
});
