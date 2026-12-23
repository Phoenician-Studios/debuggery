// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { firstLevelId } from '../bug-hunt/catalog.ts';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import { levelHref, universeHref } from '../bug-hunt/useHashRoute.ts';
import { difficulties } from '../difficulty/difficulty.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { LandingScreen } from './LandingScreen.tsx';

window.scrollTo = vi.fn();

afterEach(cleanup);

const line = (number: number) =>
  screen.getByRole('button', { name: new RegExp(`^Line ${number}:`) });

describe('LandingScreen', () => {
  it('says what this is, sends a newcomer to an easy bug and passes axe', async () => {
    const { container } = render(<LandingScreen store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.title).toBe('Debuggery');
    expect(screen.getByRole('link', { name: /Start with an easy bug/ })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    expect(screen.getByRole('link', { name: 'See the map' })).toHaveAttribute('href', universeHref);
    await expectNoAxeViolations(container);
  });

  it('sends someone who has solved a bug back to the map', () => {
    const store = inMemoryStore();
    persistBestScores(store, { [firstLevelId]: 80 });
    render(<LandingScreen store={store} />);
    expect(screen.getByRole('link', { name: /Back to the map/ })).toHaveAttribute(
      'href',
      universeHref,
    );
    expect(screen.queryByRole('link', { name: /Start with/ })).not.toBeInTheDocument();
  });

  it('shows a real Level of each difficulty', () => {
    render(<LandingScreen store={inMemoryStore()} />);
    const section = screen.getByRole('region', { name: 'What the debuggery is this?' });
    const levels = within(section).getAllByRole('link');
    expect(levels).toHaveLength(difficulties.length);
    difficulties.forEach((difficulty, index) => {
      expect(levels[index]).toHaveTextContent(new RegExp(`${difficulty}$`));
    });
  });

  it('lets a visitor solve a bug, with a reply to every click', async () => {
    const user = userEvent.setup();
    const { container } = render(<LandingScreen store={inMemoryStore()} />);
    const reply = screen.getByText('Click the line that’s wrong.');

    await user.click(line(2));
    expect(reply).toHaveTextContent('That line is fine. Every coffee adds one stamp.');
    expect(screen.queryByRole('button', { name: /^Line 2:/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /See what happened/ }));
    expect(screen.getByText('stamps = 10, isFree = false')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    await user.click(line(3));
    expect(screen.getByText('You found it.')).toHaveFocus();
    expect(screen.getByRole('link', { name: /Now try a real one/ })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });
});
