// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { App } from '../App.tsx';
import { levels } from '../bug-hunt/catalog.ts';
import { persistBestScores } from '../bug-hunt/progress.ts';
import { levelHref, levelListHref, universeHref } from '../bug-hunt/useHashRoute.ts';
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

it('shows every Level and where to start', async () => {
  const { container } = render(<App />);
  expect(await screen.findByRole('heading', { name: 'Bug Hunt' })).toHaveFocus();
  expect(rows()).toHaveLength(levels.length);
  expect(status()).toBe(`${levels.length} bugs`);
  expect(screen.getByRole('link', { name: /^Start here/ })).toHaveAttribute(
    'href',
    levelHref('pagination-gap'),
  );
  expect(document.title).toBe('All bugs · Bug Hunt · Debuggery');
  await expectNoAxeViolations(container);
});

it('says what’s solved, and what opens a locked Level', async () => {
  solve('pagination-gap');
  render(<App />);
  expect(await screen.findByRole('link', { name: /^Next up/ })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /^The products nobody could find/ })).toHaveTextContent(
    'Best: 85/100',
  );
  const locked = required(
    rows().find((row) => row.textContent.includes("Nobody called O'Malley")),
    'the row of a Java Level',
  );
  expect(locked).toHaveTextContent(
    /Opens when every star in JavaScript & TypeScript is lit\. 1 of/,
  );
  expect(within(locked).queryByRole('link')).toBeNull();
});

it('says so when everything is solved', async () => {
  solve(...levels.map(({ id }) => id));
  render(<App />);
  expect(await screen.findByText(/solved every bug that’s open to you/)).toBeInTheDocument();
});

it('keeps the filters in the address, and Clear takes them out', async () => {
  const user = userEvent.setup();
  const { container } = render(<App />);
  await user.selectOptions(await screen.findByLabelText('Difficulty'), 'Hard');
  await waitFor(() => expect(window.location.hash).toBe('#/bugs?difficulty=hard'));
  const hardLevels = levels.filter(({ difficulty }) => difficulty === 'hard');
  await waitFor(() => expect(rows()).toHaveLength(hardLevels.length));

  await user.type(screen.getByLabelText('Search'), 'nothing like this');
  expect(status()).toMatch(/No bugs match/);
  await waitFor(() =>
    expect(window.location.hash).toBe('#/bugs?q=nothing+like+this&difficulty=hard'),
  );
  await expectNoAxeViolations(container);

  await user.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(window.location.hash).toBe(levelListHref));
  await waitFor(() => expect(rows()).toHaveLength(levels.length));
  expect(screen.getByLabelText('Search')).toHaveValue('');
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
});

it('opens with the filters of a shared address', async () => {
  goTo('#/bugs?q=cart&language=typescript');
  render(<App />);
  expect(await screen.findByLabelText('Search')).toHaveValue('cart');
  expect(screen.getByLabelText('Language')).toHaveValue('typescript');
  expect(screen.getByRole('button', { name: 'Filters (1)' })).toBeInTheDocument();
});

it('leads back from a Level to the same row of the same list', async () => {
  const filtered = '#/bugs?difficulty=easy';
  goTo(filtered);
  render(<App />);
  await screen.findByLabelText('Search');
  goTo(levelHref('free-shipping-zero'));
  expect(await screen.findByRole('link', { name: '← All bugs' })).toHaveAttribute('href', filtered);
  goTo(filtered);
  expect(await screen.findByRole('link', { name: /^Free shipping.*Everything/ })).toHaveFocus();
});

it('keeps what was just typed when a Level is opened right away', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(await screen.findByLabelText('Search'), 'shipping');
  expect(window.location.hash).toBe(levelListHref);
  await user.click(screen.getByRole('link', { name: /^Free shipping.*Everything/ }));
  goTo(levelHref('free-shipping-zero'));
  expect(await screen.findByRole('link', { name: '← All bugs' })).toHaveAttribute(
    'href',
    '#/bugs?q=shipping',
  );
});

it('makes the menu open Bug Hunt the way it was last seen', async () => {
  render(<App />);
  await screen.findByLabelText('Search');
  const menuLink = () => screen.getByRole('link', { name: 'Bug Hunt' });
  expect(menuLink()).toHaveAttribute('href', levelListHref);
  cleanup();

  goTo('');
  render(<App />);
  expect(menuLink()).toHaveAttribute('href', levelListHref);
  goTo(universeHref);
  expect(menuLink()).toHaveAttribute('href', universeHref);
  expect(await screen.findByRole('link', { name: 'Galaxy' })).toHaveAttribute('aria-current');
});
