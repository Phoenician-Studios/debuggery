// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App.tsx';
import { learnHref, progressHref } from './addresses/hrefs.ts';
import { SiteFooter } from './menu/SiteFooter.tsx';
import { SiteHeader } from './menu/SiteHeader.tsx';
import { useAccount } from './progress-sync/useAccount.ts';
import { expectNoAxeViolations } from './test/axe.ts';
import { goTo } from './test/goTo.ts';

// The first test downloads a whole section, which takes a while on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

// Real, until a test breaks one of them.
vi.mock('./menu/SiteHeader.tsx', { spy: true });
vi.mock('./menu/SiteFooter.tsx', { spy: true });
vi.mock('./progress-sync/useAccount.ts', { spy: true });

const breaks = () => {
  throw new Error('Broken on purpose');
};

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  vi.restoreAllMocks();
  goTo('');
});

describe('when the site itself breaks', () => {
  beforeEach(() => void vi.spyOn(console, 'error').mockReturnValue());

  it('keeps the page and a plain menu without the header and footer', async () => {
    vi.mocked(SiteHeader).mockImplementation(breaks);
    vi.mocked(SiteFooter).mockImplementation(breaks);
    goTo(learnHref);
    const { container } = render(<App />);

    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Learn' })).toHaveFocus(),
    );
    const menu = screen.getByRole('navigation', { name: 'Main' });
    expect([...menu.querySelectorAll('a')].map(({ textContent }) => textContent)).toEqual([
      'Bug Hunt',
      'Incidents',
      'Code review',
      'Problems',
      'Labs',
      'Learn',
      'Interviews',
      'Progress',
    ]);
    await expectNoAxeViolations(container);
  });

  it('shows a way out instead of a blank screen, and recovers on another page', async () => {
    vi.mocked(useAccount).mockImplementation(breaks);
    goTo(learnHref);
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { name: 'Something broke' })).toHaveFocus();
    expect(screen.getByRole('main')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    vi.mocked(useAccount).mockReset();
    act(() => goTo(progressHref));
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Progress' })).toHaveFocus(),
    );
  });
});
