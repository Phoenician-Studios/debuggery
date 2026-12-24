import { describe, expect, it } from 'vitest';
import { pageProblem, pageScript, scriptsBehind } from './pageScripts.ts';

describe('scriptsBehind', () => {
  const build: Readonly<Record<string, string>> = {
    'Page-a1.js': `import{t as e}from"./shared-b2.js";import"./styles-c3.js";const l=()=>import("./later-d4.js");`,
    'shared-b2.js': `import{r}from"./react-e5.js";export{r as t};`,
    'styles-c3.js': `export{x}from'./shared-b2.js';`,
    'react-e5.js': `import{a}from"./Page-a1.js";`,
    'later-d4.js': `import"./lessons-f6.js";`,
  };
  const read = (file: string) => {
    const code = build[file];
    if (code === undefined) throw new Error(`${file} isn't in the build`);
    return code;
  };

  it('follows imports as far as they go, and each script once', () => {
    expect(scriptsBehind('Page-a1.js', read).toSorted()).toEqual([
      'Page-a1.js',
      'react-e5.js',
      'shared-b2.js',
      'styles-c3.js',
    ]);
  });

  it('leaves out what the page only loads later', () => {
    expect(scriptsBehind('Page-a1.js', read)).not.toContain('later-d4.js');
  });
});

describe('pageScript', () => {
  it('finds a page by its name, whatever its hash', () => {
    const files = ['BugHunt-x9.css', 'BugHuntHelp-z1.js', 'BugHunt-y8.js'];
    expect(pageScript('BugHunt', files)).toBe('BugHunt-y8.js');
    expect(pageScript('Missing', files)).toBeUndefined();
  });
});

describe('pageProblem', () => {
  it('accepts a page up to its budget', () => {
    expect(pageProblem('BugHunt', 150_000, 150)).toBeUndefined();
  });

  it('says how much a page over its budget waits for', () => {
    expect(pageProblem('BugHunt', 158_600, 150)).toContain('158.6 kB of scripts');
  });
});
