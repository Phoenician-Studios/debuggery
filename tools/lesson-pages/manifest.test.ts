import { describe, expect, it } from 'vitest';
import { filesFor, moduleOf } from './manifest.ts';

const manifest = {
  'index.html': { file: 'main.js', css: ['main.css'], imports: ['react'] },
  react: { file: 'react.js' },
  shared: { file: 'shared.js', css: ['shared.css'], imports: ['index.html', 'lesson'] },
  lesson: { file: 'lesson.js', css: ['lesson.css', 'shared.css'], imports: ['react', 'shared'] },
  text: { file: 'text.js' },
};

describe('filesFor', () => {
  it('gives what the modules need and the entry has not loaded, imports first', () => {
    expect(filesFor(manifest, ['lesson', 'text'], 'index.html')).toEqual({
      styles: ['shared.css', 'lesson.css'],
      scripts: ['shared.js', 'lesson.js', 'text.js'],
    });
  });

  it('stops when the build has no such module', () => {
    expect(() => filesFor(manifest, ['gone'], 'index.html')).toThrow('The build has no gone');
  });
});

describe('moduleOf', () => {
  const file = { file: 'a.js' };

  it('finds the module that a folder became', () => {
    expect(
      moduleOf({ 'src/retry/Retry.tsx': file, 'src/retry-waits/A.tsx': file }, 'src/retry'),
    ).toBe('src/retry/Retry.tsx');
  });

  it('stops when there is none, or more than one', () => {
    expect(() => moduleOf({}, 'src/retry')).toThrow('Expected one module in src/retry');
    expect(() => moduleOf({ 'a/B.tsx': file, 'a/C.tsx': file }, 'a')).toThrow('one module in a');
  });
});
