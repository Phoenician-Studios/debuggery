// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../storage/store.ts';
import { blueprintHref, interviewPracticeHref } from '../addresses/hrefs.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { blueprints, shortLinks } from '../catalog/blueprints.ts';
import LabsScreen from './LabsScreen.tsx';
import { saveSolvedBlueprint } from './solved.ts';

window.scrollTo = vi.fn();
afterEach(cleanup);

it('leads to every Blueprint, with the design it starts from', async () => {
  const { container } = render(<LabsScreen store={inMemoryStore()} />);
  const links = screen.getAllByRole('link', { name: /Open the lab/ });
  expect(links.map((link) => link.getAttribute('href'))).toEqual(
    blueprints.map(({ id }) => blueprintHref(id)),
  );
  expect(links.map((link) => link.getAttribute('aria-describedby'))).toEqual(
    blueprints.map(({ title }) => screen.getByRole('heading', { name: title }).id),
  );
  expect(screen.getByRole('link', { name: 'Interview practice' })).toHaveAttribute(
    'href',
    interviewPracticeHref,
  );
  expect(screen.getAllByRole('list', { name: /^The design/ })).toHaveLength(blueprints.length);
  await expectNoAxeViolations(container);
});

it('says which one is solved', async () => {
  const store = inMemoryStore();
  saveSolvedBlueprint(store, shortLinks.id);
  const { container } = render(<LabsScreen store={store} />);
  const card = screen.getByRole('region', { name: shortLinks.title });
  expect(within(card).getByText('Solved')).toBeInTheDocument();
  expect(within(card).getByRole('link', { name: /Try another design/ })).toBeInTheDocument();
  expect(screen.getAllByText('Solved')).toHaveLength(1);
  await expectNoAxeViolations(container);
});
