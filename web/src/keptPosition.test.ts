// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

/** The module as it is when a page has just loaded. */
async function loadPage(visit: 'navigate' | 'back_forward') {
  vi.resetModules();
  performance.getEntriesByType = () => [{ type: visit } as PerformanceNavigationTiming];
  const module = await import('./keptPosition.ts');
  module.keepPosition();
  return module;
}

const leaveAt = (scrollY: number) => {
  vi.stubGlobal('scrollY', scrollY);
  window.dispatchEvent(new Event('pagehide'));
};

beforeEach(() => window.history.replaceState(null, ''));

describe('keptPosition', () => {
  it('is where the reader left the page, without losing what else was noted', async () => {
    window.history.replaceState({ learnSearch: 'arrays' }, '');
    await loadPage('navigate');
    leaveAt(640);
    const { keptPosition } = await loadPage('back_forward');
    expect(keptPosition()).toBe(640);
    expect(window.history.state).toEqual({ learnSearch: 'arrays', scrollY: 640 });
  });

  it('is only for coming back', async () => {
    await loadPage('navigate');
    leaveAt(640);
    const { keptPosition } = await loadPage('navigate');
    expect(keptPosition()).toBeNull();
  });

  it('is only for the first page the app draws', async () => {
    await loadPage('navigate');
    leaveAt(640);
    const { keptPosition } = await loadPage('back_forward');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(keptPosition()).toBeNull();
  });

  it.each([[null], ['text'], [{ learnSearch: 'arrays' }], [{ scrollY: 'far' }]])(
    'is nothing when the history holds %j',
    async (state) => {
      const { keptPosition } = await loadPage('back_forward');
      window.history.replaceState(state, '');
      expect(keptPosition()).toBeNull();
    },
  );
});
