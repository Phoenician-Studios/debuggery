// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { Contents } from './Contents.tsx';
import { sectionHeadingId } from './sections.ts';

const sections = [
  { id: 'one', title: 'One' },
  { id: 'two', title: 'Two' },
];

const Page = () => (
  <>
    <Contents sections={sections} />
    {sections.map(({ id, title }) => (
      <h2 key={id} id={sectionHeadingId(id)} tabIndex={-1}>
        {title}
      </h2>
    ))}
  </>
);

const giveRoomBeside = (hasRoom: boolean) =>
  vi
    .spyOn(window, 'matchMedia')
    .mockImplementation((query) =>
      Object.assign(new EventTarget() as MediaQueryList, { matches: hasRoom, media: query }),
    );

const putHeadingAt = (title: string, top: number) =>
  vi
    .spyOn(screen.getByRole('heading', { name: title }), 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(0, top));

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('is folded away when there’s no room beside the text', async () => {
  giveRoomBeside(false);
  const { container } = render(<Page />);
  expect(screen.getByRole('group')).not.toHaveAttribute('open');
  await userEvent.click(screen.getByText('On this page'));
  await userEvent.click(screen.getByRole('button', { name: 'Two' }));
  expect(screen.getByRole('heading', { name: 'Two' })).toHaveFocus();
  await expectNoAxeViolations(container);
});

it('points out the section being read when it’s beside the text', async () => {
  giveRoomBeside(true);
  const { container } = render(<Page />);
  putHeadingAt('One', -400);
  putHeadingAt('Two', 600);
  fireEvent.scroll(window);
  expect(screen.getByRole('button', { name: 'One' })).toHaveAttribute('aria-current', 'location');
  expect(screen.getByRole('button', { name: 'Two' })).not.toHaveAttribute('aria-current');
  putHeadingAt('Two', 100);
  fireEvent.scroll(window);
  expect(screen.getByRole('button', { name: 'Two' })).toHaveAttribute('aria-current', 'location');
  await expectNoAxeViolations(container);
});
