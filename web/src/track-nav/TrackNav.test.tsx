// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { TrackNav } from './TrackNav.tsx';
import type { TrackPages } from './trackPages.ts';

const track: TrackPages = {
  name: 'Tea',
  href: '/tea',
  noun: 'lessons',
  groups: [
    {
      id: 'first',
      title: 'First steps',
      pages: [
        { id: 'water', title: 'Boiling water', href: '/water' },
        { id: 'leaves', title: 'Choosing leaves', href: '/leaves' },
      ],
    },
    { id: 'later', title: 'Later', pages: [{ id: 'milk', title: 'Adding milk', href: '/milk' }] },
  ],
};

function Page() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  return (
    <main>
      <TrackNav track={track} currentId="leaves" readIds={['water']} headingRef={headingRef} />
      <h1 ref={headingRef} tabIndex={-1}>
        Choosing leaves
      </h1>
    </main>
  );
}

const giveRoomBeside = (hasRoom: boolean) =>
  vi
    .spyOn(window, 'matchMedia')
    .mockImplementation((query) =>
      Object.assign(new EventTarget() as MediaQueryList, { matches: hasRoom, media: query }),
    );

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('shows every page beside the text, with the open one and the read ones marked', async () => {
  giveRoomBeside(true);
  const { container } = render(<Page />);
  const list = within(screen.getByRole('navigation', { name: 'Tea, all lessons' }));
  expect(list.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
    '/water',
    '/leaves',
    '/milk',
  ]);
  expect(list.getByRole('link', { current: 'page' })).toHaveTextContent('Choosing leaves');
  expect(list.getByRole('link', { name: /^Boiling water.*read$/ })).toBeInTheDocument();
  expect(list.queryByRole('link', { name: /^Adding milk.*read$/ })).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('lets the keyboard pass the list', async () => {
  giveRoomBeside(true);
  render(<Page />);
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'Skip the list' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
});

it('starts at the open page when the list is longer than the window', () => {
  giveRoomBeside(true);
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockReturnValue(900);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(20);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
  render(<Page />);
  const box = screen.getByRole('navigation').firstElementChild;
  expect(box?.scrollTop).toBe(710);
});

it('is folded away when there’s no room, and says how many there are', async () => {
  giveRoomBeside(false);
  const { container } = render(<Page />);
  expect(screen.getByRole('group')).not.toHaveAttribute('open');
  expect(screen.queryByRole('button', { name: 'Skip the list' })).not.toBeInTheDocument();
  await userEvent.click(screen.getByText('All 3 lessons'));
  expect(screen.getByRole('group')).toHaveAttribute('open');
  await expectNoAxeViolations(container);
});
