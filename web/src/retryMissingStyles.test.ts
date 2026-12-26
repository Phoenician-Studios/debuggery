// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { retryMissingStyles } from './retryMissingStyles.ts';

/** Puts a stylesheet link on the page. jsdom downloads nothing, so `sheet` says how it went. */
function addLink(sheet: object | null): HTMLLinkElement {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/assets/index.css';
  setSheet(link, sheet);
  document.head.append(link);
  return link;
}

const setSheet = (link: HTMLLinkElement | null, sheet: object | null) => {
  if (link) Object.defineProperty(link, 'sheet', { value: sheet });
};
const currentLink = () => document.querySelector('link');

const styles = { cssRules: [{}] };
const emptySheet = { cssRules: [] };
const failedDownload = {
  get cssRules() {
    throw new DOMException('Cannot access rules', 'SecurityError');
  },
};

beforeEach(() => vi.useFakeTimers());

afterEach(() => {
  vi.useRealTimers();
  document.head.replaceChildren();
});

describe('retryMissingStyles', () => {
  it('leaves a stylesheet that loaded alone', () => {
    const link = addLink(styles);
    retryMissingStyles();
    vi.runAllTimers();
    expect(currentLink()).toBe(link);
  });

  it.each([
    ['nothing came back', null],
    ['what came back has no rules', emptySheet],
    ['the download failed', failedDownload],
  ])('asks again, in the same place, when %s', (_, sheet) => {
    const link = addLink(sheet);
    retryMissingStyles();
    vi.runAllTimers();
    expect(currentLink()).not.toBe(link);
    expect(currentLink()?.getAttribute('href')).toBe('/assets/index.css');
    expect(document.querySelectorAll('link')).toHaveLength(1);
  });

  it('stops asking once it loads', () => {
    addLink(emptySheet);
    retryMissingStyles();
    vi.runAllTimers();
    const second = currentLink();
    setSheet(second, styles);
    second?.dispatchEvent(new Event('load'));
    vi.runAllTimers();
    expect(currentLink()).toBe(second);
  });

  it.each(['load', 'error'])('gives up after three tries that end in "%s"', (ending) => {
    addLink(emptySheet);
    retryMissingStyles();
    const tried = new Set<HTMLLinkElement | null>();
    for (let failure = 0; failure < 6; failure += 1) {
      vi.runAllTimers();
      tried.add(currentLink());
      currentLink()?.dispatchEvent(new Event(ending));
    }
    expect(tried.size).toBe(3);
  });
});
