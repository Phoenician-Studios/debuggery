import { describe, expect, it } from 'vitest';
import { colorFile } from './colorFile.ts';

describe('colorFile', () => {
  it.each([
    ['html', '<p class="card">Lynx</p>', ['p', 'syntax-type']],
    ['css', '.card { width: 200px; }', ['200', 'syntax-value']],
    ['typescript', 'const count = 200;', ['200', 'syntax-value']],
  ] as const)('colors %s by its own rules', (language, code, piece) => {
    const [line] = colorFile(code, language);
    expect(line).toContainEqual(piece);
    expect(line?.map(([text]) => text).join('')).toBe(code);
  });
});
