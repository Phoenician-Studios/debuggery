// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { pathHref } from '../addresses/hrefs.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { inMemoryStore } from '../storage/store.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { PathList } from './PathList.tsx';
import { paths } from './paths.ts';

afterEach(cleanup);

it('leads to every Path, with what it is for and how long it takes', async () => {
  const { container } = render(<PathList store={inMemoryStore()} />);
  const list = within(screen.getByRole('region', { name: 'Paths' }));
  const links = list.getAllByRole('link');
  expect(links.map((link) => link.getAttribute('href'))).toEqual(
    paths.map(({ id }) => pathHref(id)),
  );
  expect(links[0]).toHaveTextContent(
    /^On call.*Work from an alert to the cause.*22 pages · \d+\sh/,
  );
  await expectNoAxeViolations(container);
});

it('says how much is done instead, on every Path that has the page', async () => {
  const store = inMemoryStore();
  markRead(store, 'db-lost-updates', true);
  markRead(store, 'async', true);
  const { container } = render(<PathList store={store} />);
  expect(screen.getByRole('link', { name: /^On call/ })).toHaveTextContent(
    /1 of 22 done · \d\sh.* left$/,
  );
  expect(screen.getByRole('link', { name: /^Race conditions/ })).toHaveTextContent(
    /2 of 17 done · \d\sh.* left$/,
  );
  await expectNoAxeViolations(container);
});
