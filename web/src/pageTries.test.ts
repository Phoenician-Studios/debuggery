// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forgetPageTries, pageTriesKey } from './pageTries.ts';
import { required } from './test/required.ts';

const html = readFileSync('web/index.html', 'utf8');
const inlineScript = required(
  new DOMParser().parseFromString(html, 'text/html').querySelector('head script:not([type])'),
  "the page's own script",
).textContent;

const reload = vi.fn();

const mainScript = 'https://debuggery.test/assets/index-a1b2c3.js';

/** Runs index.html's own script, then says that a file of the page is missing. */
function openPageMissing(
  kind: 'module' | 'image',
  src = mainScript,
  body = '<div id="root"></div>',
) {
  document.body.innerHTML = body;
  // jsdom's own location can't be replaced, so the script gets one that only counts.
  new Function('location', inlineScript)({ reload, origin: 'https://debuggery.test' });
  const missing = document.createElement(kind === 'module' ? 'script' : 'img');
  if (missing instanceof HTMLScriptElement) missing.type = 'module';
  missing.src = src;
  document.body.append(missing);
  missing.dispatchEvent(new Event('error'));
}

beforeEach(() => vi.useFakeTimers());

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  reload.mockReset();
  sessionStorage.clear();
});

describe('a page without its main script', () => {
  it('waits longer each time it tries again, and then says what to do', () => {
    for (const wait of [1_000, 3_000, 10_000]) {
      reload.mockReset();
      openPageMissing('module');
      expect(document.body).toHaveTextContent('Still loading…');
      vi.advanceTimersByTime(wait - 1);
      expect(reload).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(reload).toHaveBeenCalledOnce();
    }
    reload.mockReset();
    openPageMissing('module');
    vi.runAllTimers();
    expect(document.body).toHaveTextContent('Check your connection, then reload the page.');
    expect(reload).not.toHaveBeenCalled();
  });

  it("leaves a lesson's text alone, and only says so at the end", () => {
    const page =
      '<div id="root" data-page="/lessons/arrays"><main>An array holds values.</main></div>';
    for (let attempt = 0; attempt < 3; attempt += 1) {
      openPageMissing('module', mainScript, page);
      vi.runAllTimers();
      expect(document.body).toHaveTextContent(/^An array holds values\.$/);
    }
    openPageMissing('module', mainScript, page);
    expect(document.body).toHaveTextContent(/Reload the page to get the rest\.An array holds/);
  });

  it('gets all its tries back once the script has run', () => {
    openPageMissing('module');
    expect(sessionStorage.getItem(pageTriesKey)).toBe('1');
    forgetPageTries();
    expect(sessionStorage.getItem(pageTriesKey)).toBeNull();
  });

  it("doesn't try again when it can't count", () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    openPageMissing('module');
    vi.runAllTimers();
    expect(reload).not.toHaveBeenCalled();
    expect(document.body).toHaveTextContent('Debuggery didn’t load.');
  });
});

// Cloudflare adds its analytics as a module script, and ad blockers stop it.
it.each([
  ['a picture', 'image', 'https://debuggery.test/assets/star.png'],
  ['a script from another site', 'module', 'https://static.cloudflareinsights.com/beacon.min.js'],
] as const)('ignores %s that is missing', (_, kind, src) => {
  openPageMissing(kind, src);
  vi.runAllTimers();
  expect(reload).not.toHaveBeenCalled();
  expect(document.body).toHaveTextContent('');
});
