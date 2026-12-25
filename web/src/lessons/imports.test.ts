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

  it('counts an import that takes several lines as one', () => {
    const imports = ['import {', '  act,', '  render,', "} from '@testing-library/react';"];
    const lines = colorCode([...imports, 'render();'].join('\n'), 'typescript');
    expect(splitImports(lines)).toEqual({
      imports: lines.slice(0, 4),
      importCount: 1,
      code: lines.slice(4),
      linesBeforeCode: 4,
    });
  });

  it.each([
    ['has none', '\nclass Trails {}'],
    ['has only a few lines of them', 'import a;\nimport b;\nimport c;\n\nclass Trails {}'],
    ['starts with something else', 'package a;\n\nimport b;\nimport c;\nimport d;\nimport e;'],
  ])('keeps a file whole that %s', (_reason, file) => {
    const lines = java(file);
    expect(splitImports(lines)).toEqual({
      imports: [],
      importCount: 0,
      code: lines,
      linesBeforeCode: 0,
    });
  });
});
