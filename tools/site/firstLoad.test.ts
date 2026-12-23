import { describe, expect, it } from 'vitest';
import { firstLoadAssets, firstLoadProblem } from './firstLoad.ts';

describe('firstLoadAssets', () => {
  it('finds the scripts, preloads and styles in a built page', () => {
    const html = `
      <link rel="icon" href="/icon.svg">
      <script type="module" crossorigin src="/assets/index-a1.js"></script>
      <link rel="modulepreload" crossorigin href="/assets/shared-b2.js">
      <link rel="stylesheet" crossorigin href="/assets/index-c3.css">`;
    expect(firstLoadAssets(html)).toEqual([
      'assets/index-a1.js',
      'assets/shared-b2.js',
      'assets/index-c3.css',
    ]);
  });
});

describe('firstLoadProblem', () => {
  it('accepts a first load up to the budget', () => {
    expect(firstLoadProblem(100_000, 100)).toBeUndefined();
  });

  it('says how far over budget the first load is', () => {
    expect(firstLoadProblem(102_340, 100)).toContain('102.3 kB compressed, 2.3 kB over the 100 kB');
  });
});
