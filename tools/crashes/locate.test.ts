import { SourceMap } from 'node:module';
import { expect, it } from 'vitest';
import { locate } from './locate.ts';

// Column 5 of the built file came from line 3 of App.tsx.
const map = new SourceMap({
  version: 3,
  file: 'index.js',
  sources: ['../../web/src/App.tsx'],
  sourcesContent: [''],
  names: [],
  mappings: 'IAEA',
  sourceRoot: '',
});

it('finds the line of our source behind a place in the built file', () => {
  expect(locate(map, 1, 5)).toBe('web/src/App.tsx:3');
});

it('finds nothing before the first line of ours', () => {
  expect(locate(map, 1, 2)).toBeNull();
});
