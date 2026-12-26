import { describe, expect, it, vi } from 'vitest';
import { liveSiteProblems, untilFine, type Ask, type SiteResponse } from './liveSite.ts';

const html = {
  status: 200,
  contentType: 'text/html',
  body: '<meta name="version" content="abc"><script type="module" src="/assets/a.js"></script><link href="/assets/a.css">',
};
const working: Record<string, SiteResponse> = {
  '/': html,
  '/assets/a.js': { status: 200, contentType: 'text/javascript', body: '' },
  '/assets/a.css': { status: 200, contentType: 'text/css', body: '' },
  '/api/health': { status: 200, contentType: 'application/json', body: '{"database":"ok"}' },
};

/** A working site, apart from the paths given. */
function site(changes: Record<string, SiteResponse> = {}): Ask {
  return (path) => {
    const response = { ...working, ...changes }[path];
    return response ? Promise.resolve(response) : Promise.reject(new Error('timed out'));
  };
}

describe('liveSiteProblems', () => {
  it('finds nothing wrong with a site that serves the right build', async () => {
    expect(await liveSiteProblems(site(), 'abc')).toEqual([]);
  });

  it('accepts any build when no commit is given', async () => {
    expect(await liveSiteProblems(site())).toEqual([]);
  });

  it('names both commits when the site serves another build', async () => {
    const [problem] = await liveSiteProblems(site(), 'def');
    expect(problem).toMatch(/serves abc.*should serve def/);
  });

  it.each([
    ['a script is missing', { '/assets/a.js': html }, '/assets/a.js came back as text/html.'],
    ['a style is missing', { '/assets/a.css': html }, '/assets/a.css came back as text/html.'],
    ['the page is blank', { '/': { ...html, body: '' } }, 'The home page has no script.'],
    ['the page fails', { '/': { ...html, status: 522 } }, '/ answered 522.'],
    ['the API fails', { '/api/health': { ...html, status: 500 } }, '/api/health answered 500.'],
    [
      'the build has no version',
      { '/': { ...html, body: html.body.replace('"abc"', '') } },
      'The site serves a build with no version, but it should serve abc.',
    ],
    [
      'the API answers with a page',
      { '/api/health': html },
      "/api/health didn't say that the database works.",
    ],
  ])('says so when %s', async (_, changes, problem) => {
    expect(await liveSiteProblems(site(changes), 'abc')).toEqual([problem]);
  });

  it('reports every address that does not answer', async () => {
    const problems = await liveSiteProblems(() => Promise.reject(new Error('timed out')), 'abc');
    expect(problems).toHaveLength(2);
    expect(problems[0]).toBe("/ didn't answer: timed out");
  });
});

describe('untilFine', () => {
  const pause = () => Promise.resolve();

  it('forgives a check that fails once', async () => {
    const check = vi.fn().mockResolvedValueOnce(['down']).mockResolvedValue([]);
    expect(await untilFine(check, 3, pause)).toEqual([]);
    expect(check).toHaveBeenCalledTimes(2);
  });

  it('gives up after the last attempt', async () => {
    const check = vi.fn().mockResolvedValue(['down']);
    expect(await untilFine(check, 3, pause)).toEqual(['down']);
    expect(check).toHaveBeenCalledTimes(3);
  });
});
