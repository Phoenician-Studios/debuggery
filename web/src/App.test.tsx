// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import userEvent from '@testing-library/user-event';
import { levels } from './bug-hunt/catalog.ts';
import { bestScoresKey, loadBestScores, persistBestScores } from './bug-hunt/progress.ts';
import { levelHref } from './bug-hunt/useHashRoute.ts';
import { App } from './App.tsx';
import { expectNoAxeViolations } from './test/axe.ts';
import { goTo } from './test/goTo.ts';

// Loading the editor for the first time can outlast the wait for a heading on a busy machine.
beforeAll(async () => {
  await import('./practice/PracticeSection.tsx');
});

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  goTo('');
});

describe('App', () => {
  it('moves between Bug Hunt, Problems and Lessons', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('link', { name: 'Bug Hunt' })).toHaveAttribute('aria-current');

    goTo('#/problems');
    expect(await screen.findByRole('heading', { name: 'Problems' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Problems' })).toHaveAttribute('aria-current');
    await expectNoAxeViolations(container);

    goTo('#/lessons');
    expect(await screen.findByRole('heading', { name: 'Lessons' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bug Hunt' })).not.toHaveAttribute('aria-current');
  });

  it('forgets scores that another tab reset, so solving a Level does not bring them back', async () => {
    const user = userEvent.setup();
    const [first, second] = levels;
    if (!first || !second) throw new Error('Test setup: needs two Levels');
    persistBestScores(window.localStorage, { [first.id]: 80 });
    render(<App />);

    persistBestScores(window.localStorage, {});
    act(() => void window.dispatchEvent(new StorageEvent('storage', { key: bestScoresKey })));
    goTo(levelHref(second.id));
    await user.click(
      screen.getByRole('button', { name: new RegExp(`^Line ${second.fault.line}:`) }),
    );
    const summary = second.fixes.find((fix) => fix.correct)?.summary ?? '';
    await user.click(screen.getByText(summary));

    expect(Object.keys(loadBestScores(window.localStorage))).toEqual([second.id]);
  });
});
