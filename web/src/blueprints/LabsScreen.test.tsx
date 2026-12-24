// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { blueprintHref } from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { blueprints, ticketSale } from './catalog.ts';
import LabsScreen from './LabsScreen.tsx';
import { saveSolvedBlueprint } from './solved.ts';

window.scrollTo = vi.fn();
afterEach(cleanup);

it('opens the ticket sale, and shows the design it starts from', async () => {
  const { container } = render(<LabsScreen store={inMemoryStore()} />);
  expect(screen.getByRole('link', { name: /Open the lab/ })).toHaveAttribute(
    'href',
    blueprintHref(ticketSale.id),
  );
  expect(screen.getByRole('heading', { name: '1 server' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('says when it is solved', async () => {
  const store = inMemoryStore();
  saveSolvedBlueprint(store, ticketSale.id);
  const { container } = render(<LabsScreen store={store} />);
  expect(screen.getByText('Solved')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /Try another design/ })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('shows every Blueprint there is', () => {
  // The page is built around one. A second needs a list here.
  expect(blueprints).toEqual([ticketSale]);
});
