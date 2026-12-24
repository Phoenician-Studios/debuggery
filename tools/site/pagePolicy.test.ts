import { describe, expect, it } from 'vitest';
import { pagePolicyProblems } from './pagePolicy.ts';

// The hash of `run()`.
const hash = "'sha256-AvyuiL0SD1mVY3NNxR+V2uo+lhk6RMFrytWmRt6CrJQ='";
const html = '<head><script>run()</script><script type="module" src="/a.js"></script></head>';
const headers = `/*\n  Content-Security-Policy: script-src 'self' ${hash}\n`;

describe('pagePolicyProblems', () => {
  it('accepts a page whose inline script is allowed', () => {
    expect(pagePolicyProblems(headers, html, 'a.html')).toEqual([]);
  });

  it('gives the hash to add when an inline script has changed', () => {
    const [problem, ...others] = pagePolicyProblems(
      headers,
      html.replace('run()', 'walk()'),
      'a.html',
    );
    expect(problem).toMatch(/in a\.html\. .*'sha256-[A-Za-z0-9+/]{43}='$/);
    expect(others).toEqual([]);
  });

  it.each([
    ['the file is empty', ''],
    ['the policy is for another path', headers.replace('/*', '/other')],
  ])('notices when %s', (_, file) => {
    expect(pagePolicyProblems(file, html, 'a.html')).toEqual([
      '_headers has to give /* a Content-Security-Policy.',
    ]);
  });
});
