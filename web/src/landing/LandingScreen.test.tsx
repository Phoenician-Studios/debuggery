// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { continueHref, levelHref } from '../addresses/hrefs.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { firstLevelId } from '../catalog/levels.ts';
import { menuSections, practiceSections } from '../menu/sections.ts';
import { saveLastOpened } from '../player-progress/lastOpened.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { mira } from '../test/mira.ts';
import { LandingScreen } from './LandingScreen.tsx';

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

describe('LandingScreen', () => {
  it('says what this is, and has one button to start with for a newcomer', async () => {
    const { container } = render(<LandingScreen store={inMemoryStore()} player={null} />);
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
    const { container } = render(<LandingScreen store={inMemoryStore()} player={null} />);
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

  it('stays the same for somebody who has played, and its button leads to what they were doing', async () => {
    const { container } = render(<LandingScreen store={returningStore()} player={mira} />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Think like an engineer.' }),
    ).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Continue where you left off →' })).toHaveAttribute(
      'href',
      continueHref,
    );
    expect(screen.queryByRole('link', { name: /^Start with/ })).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Try a small bug here' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads somebody who has played on from the tiny bug to what they were doing', async () => {
    const user = userEvent.setup();
    render(<LandingScreen store={returningStore()} player={null} />);
    await guessLine(user, line(3));
    const answer = screen.getByRole('region', { name: 'Try a small bug here' });
    expect(
      within(answer).getByRole('link', { name: 'Continue where you left off →' }),
    ).toHaveAttribute('href', continueHref);
    expect(screen.queryByText(/It takes about/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Next: a bug/ })).not.toBeInTheDocument();
  });

  it.each([
    ['who has played', returningStore],
    ['who hasn’t started', inMemoryStore],
  ])('has no way into something to solve for a blocked player %s', async (_, makeStore) => {
    const user = userEvent.setup();
    const blocked = { ...mira, standing: 'blocked' as const };
    const { container } = render(<LandingScreen store={makeStore()} player={blocked} />);
    const waysOn = { name: /^(Start with|Continue where|Next: a bug)/ };
    expect(screen.queryByRole('link', waysOn)).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Try a small bug here' })).toBeInTheDocument();

    await guessLine(user, line(3));
    expect(screen.getByText('You found it.')).toHaveFocus();
    expect(screen.queryByRole('link', waysOn)).not.toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('doesn’t tell a new player who is signed in that they don’t need an account', () => {
    render(<LandingScreen store={inMemoryStore()} player={mira} />);
    expect(screen.getByRole('link', { name: 'Start with an easy bug →' })).toBeInTheDocument();
    expect(screen.getByText('It’s free.')).toBeInTheDocument();
  });

  it('keeps up when another tab or the account adds a solved bug', () => {
    const store = inMemoryStore();
    const { rerender } = render(<LandingScreen store={store} player={null} />);
    persistBestScores(store, { [firstLevelId]: 80 });
    rerender(<LandingScreen store={store} player={null} />);
    expect(screen.getByRole('link', { name: /^Continue where/ })).toBeInTheDocument();
  });

  it('leads to every section, in the menu’s order', () => {
    render(<LandingScreen store={inMemoryStore()} player={null} />);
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
