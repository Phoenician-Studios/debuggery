// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { App } from '../App.tsx';
import { levels } from '../bug-hunt/catalog.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { currentAddress } from '../addresses/currentAddress.ts';
import { levelHref, levelListHref, universeHref } from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { goTo } from '../test/goTo.ts';
import { required } from '../test/required.ts';

beforeAll(async () => {
  await Promise.all([import('../bug-hunt/BugHunt.tsx'), import('./LevelListScreen.tsx')]);
});

beforeEach(() => goTo(levelListHref));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  goTo('');
});

const rows = () => within(screen.getByRole('main')).getAllByRole('listitem');
const status = () => screen.getByRole('status').textContent;
const solve = (...ids: string[]) =>
  persistBestScores(window.localStorage, Object.fromEntries(ids.map((id) => [id, 85])));

it('shows a few Levels of each difficulty, every one on request, and where to start', async () => {
  const user = userEvent.setup();
  const { container } = render(<App />);
  await waitFor(() => expect(screen.getByRole('heading', { name: 'Bug Hunt' })).toHaveFocus());
  expect(rows().length).toBeLessThan(levels.length / 2);
  await expectNoAxeViolations(container);

  const easyLevels = levels.filter(({ difficulty }) => difficulty === 'easy');
  const easy = screen.getByRole('region', { name: /^easy/i });
  await user.click(within(easy).getByRole('button', { name: /^Show all/ }));
  expect(within(easy).getAllByRole('listitem')).toHaveLength(easyLevels.length);
  expect(within(easy).getByRole('heading')).toHaveFocus();
  for (const button of screen.getAllByRole('button', { name: /^Show all/ })) {
    await user.click(button);
  }
  expect(rows()).toHaveLength(levels.length);
  expect(status()).toBe(`${levels.length} bugs`);
  expect(screen.getByRole('link', { name: /^Start here/ })).toHaveAttribute(
    'href',
    levelHref('pagination-gap'),
  );
  expect(document.title).toBe('All bugs · Bug Hunt · Debuggery');
  await expectNoAxeViolations(container);
});

it('says what’s solved, and has every Java Level open', async () => {
  const user = userEvent.setup();
  solve('pagination-gap');
  render(<App />);
  expect(await screen.findByRole('link', { name: /^Next up/ })).toBeInTheDocument();
  const easy = screen.getByRole('region', { name: /^easy 1 of \d+ solved$/i });
  expect(within(easy).queryByRole('link', { name: /^The products nobody/ })).toBeNull();
  await user.click(within(easy).getByRole('button', { name: /^Show all/ }));
  expect(screen.getByRole('link', { name: /^The products nobody could find/ })).toHaveTextContent(
    'Best: 85/100',
  );
  expect(screen.getByRole('link', { name: /^Nobody called O'Malley/ })).toBeInTheDocument();
});

it('says so when everything is solved', async () => {
  solve(...levels.map(({ id }) => id));
  render(<App />);
  expect(await screen.findByText(/solved every bug/)).toBeInTheDocument();
});

it('keeps the filters in the address, and Clear takes them out', async () => {
  const user = userEvent.setup();
  const { container } = render(<App />);
  await user.selectOptions(await screen.findByLabelText('Difficulty'), 'Hard');
  await waitFor(() => expect(currentAddress()).toBe('/#/bugs?difficulty=hard'));
  const hardLevels = levels.filter(({ difficulty }) => difficulty === 'hard');
  await waitFor(() => expect(rows()).toHaveLength(hardLevels.length));

  await user.type(screen.getByLabelText('Search'), 'nothing like this');
  expect(status()).toMatch(/No bugs match/);
  await waitFor(() => expect(currentAddress()).toBe('/#/bugs?q=nothing+like+this&difficulty=hard'));
  await expectNoAxeViolations(container);

  await user.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(currentAddress()).toBe(levelListHref));
  await waitFor(() => expect(status()).toBe(`${levels.length} bugs`));
  expect(screen.getByLabelText('Search')).toHaveValue('');
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
});

it('opens with the filters of a shared address', async () => {
  goTo('/#/bugs?q=cart&language=typescript');
  render(<App />);
  expect(await screen.findByLabelText('Search')).toHaveValue('cart');
  expect(screen.getByLabelText('Language')).toHaveValue('typescript');
  expect(screen.getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
});

it('leads back from a Level to the same row of the same list', async () => {
  const filtered = '/#/bugs?difficulty=easy';
  goTo(filtered);
  render(<App />);
  await userEvent.click(await screen.findByRole('link', { name: /^Free shipping.*Everything/ }));
  goTo(levelHref('free-shipping-zero'));
  expect(await screen.findByRole('link', { name: '← Filtered bugs' })).toHaveAttribute(
    'href',
    filtered,
  );
  goTo(filtered);
  const link = await screen.findByRole('link', { name: /^Free shipping.*Everything/ });
  await waitFor(() => expect(link).toHaveFocus());
});

it('shows the row of the Level that was left, even among the hidden ones', async () => {
  const last = required(
    levels.findLast(({ difficulty }) => difficulty === 'easy'),
    'an easy Level',
  );
  goTo(levelHref(last.id));
  render(<App />);
  await waitFor(() => expect(screen.getByRole('heading', { name: last.title })).toHaveFocus());
  goTo(levelListHref);
  const link = await screen.findByRole('link', { name: new RegExp(`^${last.title}`) });
  await waitFor(() => expect(link).toHaveFocus());
});

it('keeps what was just typed when a Level is opened right away', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(await screen.findByLabelText('Search'), 'shipping');
  expect(currentAddress()).toBe(levelListHref);
  await user.click(screen.getByRole('link', { name: /^Free shipping.*Everything/ }));
  goTo(levelHref('free-shipping-zero'));
  expect(await screen.findByRole('link', { name: '← Filtered bugs' })).toHaveAttribute(
    'href',
    '/#/bugs?q=shipping',
  );
});

it('goes on to the next bug the filters show, even once this one is solved', async () => {
  const inJava = levels.filter(({ language }) => language === 'java');
  const [first, second] = [required(inJava[0], 'a Java Level'), required(inJava[1], 'another')];
  goTo('/#/bugs?language=java&progress=unsolved');
  render(<App />);
  await userEvent.click(await screen.findByRole('link', { name: new RegExp(`^${first.title}`) }));
  solve(first.id);
  goTo(levelHref(first.id));

  const next = await screen.findByRole('link', { name: `Next: ${second.title}` });
  expect(next).toHaveAttribute('href', levelHref(second.id));
  const place = `1 of ${inJava.length}, show the list`;
  expect(screen.getByRole('button', { name: place })).toBeInTheDocument();
});

it('makes the menu and the footer open Bug Hunt the way it was last seen', async () => {
  render(<App />);
  await screen.findByLabelText('Search');
  const bugHuntLinks = () =>
    // The one in the menu is hidden until Practice is open.
    [...document.querySelectorAll('.site-header a, .site-footer a')]
      .filter(({ textContent }) => textContent.startsWith('Bug Hunt'))
      .map((link) => link.getAttribute('href'));
  expect(bugHuntLinks()).toEqual([levelListHref, levelListHref]);
  cleanup();

  goTo('');
  render(<App />);
  expect(bugHuntLinks()).toEqual([levelListHref, levelListHref]);
  goTo(universeHref);
  // The map has no footer.
  expect(bugHuntLinks()).toEqual([universeHref]);
  expect(await screen.findByRole('link', { name: 'Map' })).toHaveAttribute('aria-current');
});
