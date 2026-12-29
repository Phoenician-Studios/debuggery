// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { blueprints, shortLinks, ticketSale } from '../catalog/blueprints.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import BlueprintSection from './BlueprintSection.tsx';
import { labs } from './labs.ts';

afterEach(cleanup);

it.each(blueprints)('opens $id', ({ id, title }) => {
  render(<BlueprintSection blueprintId={id} store={inMemoryStore()} />);
  expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
});

it('has every lab in the list that the build writes pages from', () => {
  expect(labs.map(({ summary }) => summary)).toEqual(blueprints);
});

it('starts each lab with its own design when you go straight from one to another', () => {
  const savedShortLinks = `debuggery.blueprints.${shortLinks.id}`;
  const direct = inMemoryStore();
  render(<BlueprintSection blueprintId={shortLinks.id} store={direct} />);
  cleanup();

  const store = inMemoryStore();
  const { rerender } = render(<BlueprintSection blueprintId={ticketSale.id} store={store} />);
  rerender(<BlueprintSection blueprintId={shortLinks.id} store={store} />);

  const saved = store.getItem(savedShortLinks);
  expect(saved).not.toBeNull();
  expect(saved).toBe(direct.getItem(savedShortLinks));
});

it('says when there is no such Blueprint', async () => {
  const { container } = render(<BlueprintSection blueprintId="nope" store={inMemoryStore()} />);
  expect(screen.getByText(/There’s no lab called “nope”/)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
