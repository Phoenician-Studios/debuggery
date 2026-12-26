// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore, persistBestScores, practicedScore } from '../bug-hunt/progress.ts';
import { lessonHref, reviewHref, universeHref } from '../addresses/hrefs.ts';
import { lessons } from '../lessons/catalog.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { reviews } from './catalog.ts';
import ReviewsScreen from './ReviewsScreen.tsx';

window.scrollTo = vi.fn();
afterEach(cleanup);

const first = required(reviews[0], 'a review');

it('lists every pull request to review', async () => {
  const { container } = render(<ReviewsScreen store={inMemoryStore()} />);
  expect(screen.getByRole('heading', { name: 'Code review' })).toHaveFocus();
  expect(screen.getByRole('link', { name: '← Bug Hunt' })).toHaveAttribute('href', universeHref);
  expect(screen.getAllByRole('listitem')).toHaveLength(reviews.length);
  expect(screen.getByRole('link', { name: new RegExp(first.title) })).toHaveAttribute(
    'href',
    reviewHref(first.id),
  );
  await expectNoAxeViolations(container);
});

it('says which language each one is in', () => {
  render(<ReviewsScreen store={inMemoryStore()} />);
  for (const { title, stack } of reviews) {
    expect(screen.getByRole('link', { name: new RegExp(title) })).toHaveTextContent(stack);
  }
});

it('leads somebody new to the lesson about reviewing', () => {
  render(<ReviewsScreen store={inMemoryStore()} />);
  expect(screen.getByRole('link', { name: /^what to look for/ })).toHaveAttribute(
    'href',
    lessonHref('code-review'),
  );
  expect(lessons.map(({ id }) => id)).toContain('code-review');
});

it.each([
  [practicedScore, 'Reviewed in practice'],
  [85, /85\/100/],
])('shows a review that ended with %s', (score, text) => {
  const store = inMemoryStore();
  persistBestScores(store, { [first.id]: score });
  render(<ReviewsScreen store={store} />);
  expect(screen.getByText(text)).toBeInTheDocument();
});
