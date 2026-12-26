// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { inlineScript } from '../test/inlineScript.ts';
import { briefWidthKey, saveBriefWidth } from './briefWidth.ts';

const runInlineScript = () => new Function(inlineScript)();
const widthOnPage = () => document.documentElement.style.getPropertyValue('--brief-width');

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  document.documentElement.removeAttribute('style');
});

it('has the column at the width this browser left it, before the app is there', () => {
  saveBriefWidth(window.localStorage, 30);
  runInlineScript();
  expect(widthOnPage()).toBe('30rem');
});

it.each([
  ['nothing is saved', () => undefined],
  ['what’s saved isn’t a width', () => window.localStorage.setItem(briefWidthKey, 'wide')],
  [
    'storage is blocked',
    () =>
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new DOMException('Blocked', 'SecurityError');
      }),
  ],
])('leaves the usual width when %s', (_, arrange) => {
  arrange();
  runInlineScript();
  expect(widthOnPage()).toBe('');
});
