// @vitest-environment node
import { expect, it } from 'vitest';
import { libraryFiles } from './libraryFiles.ts';

it('collects a library and the ones it builds on, without their comments', () => {
  const files = libraryFiles(['es2015']);
  expect(Object.keys(files)).toEqual(
    expect.arrayContaining(['lib.es2015.d.ts', 'lib.es5.d.ts', 'lib.es2015.promise.d.ts']),
  );
  expect(files['lib.es2015.d.ts']).toContain('/// <reference lib="es5" />');
  expect(files['lib.es5.d.ts']).toContain('interface Array<T>');
  expect(files['lib.es5.d.ts']).not.toContain('/**');
});
