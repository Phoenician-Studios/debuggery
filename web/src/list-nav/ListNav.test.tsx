// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { ItemList } from './itemList.ts';
import { ListNav } from './ListNav.tsx';

const list: ItemList = {
  name: 'All kettles',
  href: '/#/kettles',
  items: [
    { id: 'whistle', title: 'It never whistles', difficulty: 'easy' },
    { id: 'lid', title: 'The lid that wouldn’t shut', difficulty: 'medium' },
    { id: 'cord', title: 'A cord too short', difficulty: 'hard' },
  ],
  hrefOf: (id) => `/#/kettles/${id}`,
  isDone: (id) => id === 'whistle',
  doneWord: 'Mended',
};

const show = (currentId: string) =>
  render(
    <main>
      <h1>A kettle</h1>
      <ListNav list={list} currentId={currentId} />
    </main>,
  );
const openPicker = async () => {
  await userEvent.click(screen.getByRole('button', { name: /show the list$/ }));
  return screen.findByRole('dialog', { name: 'All kettles' });
};

afterEach(() => {
  cleanup();
  vi.doUnmock('./ListPicker.tsx');
  vi.resetModules();
});

it('leads to the list and to both neighbors, and says where this one is', async () => {
  const { container } = show('lid');
  const nav = screen.getByRole('navigation', { name: 'All kettles' });
  const link = (name: string) => within(nav).getByRole('link', { name });
  expect(link('← All kettles')).toHaveAttribute('href', '/#/kettles');
  expect(link('Previous: It never whistles')).toHaveAttribute('href', '/#/kettles/whistle');
  expect(link('Next: A cord too short')).toHaveAttribute('href', '/#/kettles/cord');
  expect(screen.getByRole('button', { name: '2 of 3, show the list' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it.each([
  { end: 'first', id: 'whistle', off: 'Previous', on: /^Next: / },
  { end: 'last', id: 'cord', off: 'Next', on: /^Previous: / },
])('keeps $off in its place on the $end one, and leads nowhere', async ({ id, off, on }) => {
  const { container } = show(id);
  const disabled = screen.getByRole('link', { name: off });
  expect(disabled).toHaveAttribute('aria-disabled', 'true');
  expect(disabled).not.toHaveAttribute('href');
  expect(screen.getByRole('link', { name: on })).toHaveAttribute('href');
  await expectNoAxeViolations(container);
});

it('only leads back when this one isn’t in the list', () => {
  show('teapot');
  expect(screen.getByRole('link', { name: '← All kettles' })).toBeInTheDocument();
  expect(screen.getAllByRole('link')).toHaveLength(1);
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
});

it('opens the whole list at this one, and says which are done', async () => {
  const { container } = show('lid');
  const dialog = await openPicker();
  const links = within(dialog).getAllByRole('link');
  expect(links.map((link) => link.getAttribute('href'))).toEqual([
    '/#/kettles/whistle',
    '/#/kettles/lid',
    '/#/kettles/cord',
  ]);
  expect(links[0]).toHaveTextContent('It never whistleseasyMended');
  expect(links[1]).toHaveAttribute('aria-current', 'page');
  expect(links[1]).toHaveFocus();
  expect(within(dialog).getAllByText('Mended')).toHaveLength(1);
  await expectNoAxeViolations(container);
});

it('has focus on this one from the moment it opens', async () => {
  show('lid');
  const focusedAtFirst = new Promise<Element | null>((resolve) => {
    const observer = new MutationObserver(() => {
      if (!screen.queryByRole('dialog')) return;
      observer.disconnect();
      resolve(document.activeElement);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
  });
  await openPicker();
  expect(await focusedAtFirst).toBe(screen.getByRole('link', { name: /^The lid/ }));
});

it('closes with the button, with Escape, and on the one that’s open already', async () => {
  show('lid');
  await openPicker();
  await userEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

  const dialog = await openPicker();
  dialog.dispatchEvent(new Event('cancel', { cancelable: true }));
  await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

  await openPicker();
  await userEvent.click(screen.getByRole('link', { name: /^The lid/ }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('goes to the page with the list when the picker can’t be downloaded', async () => {
  vi.doMock('./ListPicker.tsx', () => {
    throw new Error('Offline');
  });
  show('lid');
  await userEvent.click(screen.getByRole('button', { name: /show the list$/ }));
  await vi.waitFor(() => expect(window.location.hash).toBe('#/kettles'));
  window.location.hash = '';
});
