// @vitest-environment jsdom
import { cleanup, configure, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { interviewPlanHref, levelHref, progressHref, universeHref } from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { firstLevelId, levels } from '../catalog/levels.ts';
import { firstChoice, saveChoice } from '../interview-plan/choice.ts';
import { menuSections, practiceSections } from '../menu/sections.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { mira } from '../test/mira.ts';
import { LandingScreen } from './LandingScreen.tsx';
import { pickUpsFor } from './pickUp.ts';

vi.mock('./pickUp.ts', { spy: true });

// Loading the card for the first time can take over a second on a busy machine.
configure({ asyncUtilTimeout: 5_000 });

window.scrollTo = vi.fn();

afterEach(cleanup);

const line = (number: number) =>
  screen.getByRole('button', { name: new RegExp(`^Line ${number}:`) });

/** Someone who opened the first bug and left. */
function returningStore() {
  const store = inMemoryStore();
  saveLastOpened(store, { kind: 'level', id: firstLevelId });
  return store;
}

const firstLevelTitle = levels.find(({ id }) => id === firstLevelId)?.title ?? '';

describe('LandingScreen', () => {
  it('says what this is, and has one button to start with for a newcomer', async () => {
    const { container } = render(<LandingScreen store={inMemoryStore()} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(document.title).toBe('Debuggery');
    expect(screen.getByText(/^It’s free\. You sign in .* to play/)).toBeInTheDocument();
    const start = screen.getByRole('link', { name: 'Start with an easy bug →' });
    expect(start).toHaveAttribute('href', levelHref(firstLevelId));
    expect(screen.getByRole('region', { name: 'Or try a small one here' })).toBeInTheDocument();
    // Every other link leads to a section.
    const ways = screen.getByRole('navigation', { name: 'What else you can do here' });
    expect(screen.getAllByRole('link')).toEqual([start, ...within(ways).getAllByRole('link')]);
    await expectNoAxeViolations(container);
  });

  it('lets a visitor solve a bug, with a reply to every click', async () => {
    const user = userEvent.setup();
    const { container } = render(<LandingScreen store={inMemoryStore()} />);
    const reply = screen.getByRole('status');
    expect(screen.getByText('Select the line that’s wrong.')).toBeInTheDocument();

    await guessLine(user, line(2));
    expect(reply).toHaveTextContent('That line is fine. Every coffee adds one stamp.');
    expect(screen.queryByRole('button', { name: /^Line 2:/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'See what happened on the tenth coffee' }));
    const value = screen.getByRole('group', { name: 'On the tenth coffee' });
    expect(value).toHaveTextContent('stamps = 10, isFree = false');
    expect(value).toHaveFocus();
    await expectNoAxeViolations(container);

    await guessLine(user, line(3));
    expect(screen.getByText('You found it.')).toHaveFocus();
    expect(screen.getByRole('link', { name: /^Next: a bug in a real program/ })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });

  it('leads someone back to what they had open', async () => {
    const { container } = render(<LandingScreen store={returningStore()} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Welcome back.' })).toHaveFocus();
    const card = await screen.findByRole('region', { name: firstLevelTitle });
    expect(within(card).getByText('Where you left off in Bug Hunt')).toBeInTheDocument();
    expect(
      within(card).getByRole('link', { name: `Continue: ${firstLevelTitle} →` }),
    ).toHaveAttribute('href', levelHref(firstLevelId));
    expect(screen.queryByRole('link', { name: /^Start with/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See your progress' })).toHaveAttribute(
      'href',
      progressHref,
    );
    await expectNoAxeViolations(container);
  });

  it('puts an interview plan first, with what they had open under it', async () => {
    const store = returningStore();
    saveChoice(store, firstChoice);
    const { container } = render(<LandingScreen store={store} />);
    const plan = await screen.findByRole('link', { name: /^Continue: Backend with Java/ });
    expect(plan).toHaveAttribute('href', interviewPlanHref);
    expect(screen.getByRole('link', { name: firstLevelTitle })).toHaveAttribute(
      'href',
      levelHref(firstLevelId),
    );
    await expectNoAxeViolations(container);
  });

  it('greets a player who’s signed in by name', async () => {
    render(<LandingScreen store={returningStore()} player={{ ...mira, chosenName: 'Mira' }} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Welcome back, Mira.');
    await screen.findByRole('region', { name: firstLevelTitle });
  });

  it('keeps up when another tab or the account adds a solved bug', async () => {
    const store = inMemoryStore();
    const { rerender } = render(<LandingScreen store={store} />);
    persistBestScores(store, { [firstLevelId]: 80 });
    rerender(<LandingScreen store={store} />);
    expect(screen.getByText(`You’ve solved 1 of ${levels.length} bugs.`)).toBeInTheDocument();
    expect(await screen.findByText('Next in Bug Hunt')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Start: / })).toBeInTheDocument();
  });

  it('leads back to the map once there’s nothing left', async () => {
    vi.mocked(pickUpsFor).mockReturnValueOnce([]);
    const { container } = render(<LandingScreen store={returningStore()} />);
    expect(await screen.findByRole('link', { name: /Back to the map/ })).toHaveAttribute(
      'href',
      universeHref,
    );
    await expectNoAxeViolations(container);
  });

  it('leads to every section, in the menu’s order', () => {
    render(<LandingScreen store={inMemoryStore()} />);
    const ways = screen.getByRole('navigation', { name: 'What else you can do here' });
    const [learn, interviews] = menuSections;
    const expected = [...practiceSections, learn, interviews];
    const links = within(ways).getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      expected.map(({ href }) => href),
    );
    links.forEach((link, index) => expect(link).toHaveTextContent(expected[index]?.name ?? ''));
  });
});
