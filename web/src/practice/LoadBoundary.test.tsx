// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotLoaded } from '../notLoaded.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { LoadBoundary } from './LoadBoundary.tsx';

beforeEach(() => void vi.spyOn(console, 'error').mockReturnValue());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  goTo('');
});

function Failing({ error }: { error: unknown }): never {
  throw error;
}

const broken = <Failing error={new TypeError('x is not a function')} />;
const missing = <Failing error={new NotLoaded(new TypeError('Failed to fetch'))} />;
const links = () =>
  screen.getAllByRole('link').map((link) => [link.textContent, link.getAttribute('href')]);

describe('LoadBoundary', () => {
  it('says a page that broke is our fault, and asks what happened', async () => {
    goTo('/#/bug-hunt/pagination-gap');
    const { container } = render(<LoadBoundary children={broken} />);
    expect(screen.getByRole('heading', { name: 'Something broke' })).toHaveFocus();
    expect(screen.getByText(/bug of ours\. Your progress is still saved/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    expect(links()).toEqual([
      ['Tell us what happened', '/#/feedback/bug-hunt/pagination-gap'],
      ['Go to the home page', '/#/'],
    ]);
    await expectNoAxeViolations(container);
  });

  it('says so when a page didn’t arrive', async () => {
    const { container } = render(<LoadBoundary children={missing} />);
    expect(screen.getByRole('heading', { name: 'This page didn’t load' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('offers a reload only once the player is back online', async () => {
    const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const { container } = render(<LoadBoundary children={missing} />);
    expect(screen.getByRole('heading', { name: 'You’re offline' })).toHaveFocus();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    await expectNoAxeViolations(container);

    onLine.mockReturnValue(true);
    act(() => void window.dispatchEvent(new Event('online')));
    expect(screen.getByRole('heading', { name: 'This page didn’t load' })).toHaveFocus();
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  });

  it('never links to the page that broke', () => {
    goTo('/#/');
    render(<LoadBoundary children={broken} />);
    expect(links()).toEqual([
      ['Tell us what happened', '/#/feedback'],
      ['Go to the map', '/#/bug-hunt'],
    ]);
    cleanup();

    goTo('/#/feedback/learn');
    render(<LoadBoundary children={broken} />);
    expect(links()).toEqual([['Go to the home page', '/#/']]);
  });

  it('tries again when the player goes to another page', () => {
    const { rerender } = render(<LoadBoundary page="/#/learn" children={broken} />);
    rerender(<LoadBoundary page="/#/learn" children={<p>Problems</p>} />);
    expect(screen.getByRole('heading', { name: 'Something broke' })).toBeInTheDocument();
    rerender(<LoadBoundary page="/#/problems" children={<p>Problems</p>} />);
    expect(screen.getByText('Problems')).toBeInTheDocument();
  });
});
