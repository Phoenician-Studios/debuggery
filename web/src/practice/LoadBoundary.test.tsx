// @vitest-environment jsdom
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { LoadBoundary } from './LoadBoundary.tsx';

beforeEach(() => void vi.spyOn(console, 'error').mockReturnValue());
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function Broken(): never {
  throw new Error('Not downloaded');
}

it('offers a reload when a page fails', async () => {
  const { container } = render(<LoadBoundary children={<Broken />} />);
  expect(screen.getByRole('alert')).toHaveTextContent('This page didn’t load.');
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Tell us it’s broken' })).toBeInTheDocument();
  await expectNoAxeViolations(container);
});

it('says when the player is offline, and offers a reload once they are back', async () => {
  const onLine = vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  const { container } = render(<LoadBoundary children={<Broken />} />);
  expect(screen.getByRole('alert')).toHaveTextContent('You’re offline');
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  await expectNoAxeViolations(container);

  onLine.mockReturnValue(true);
  act(() => void window.dispatchEvent(new Event('online')));
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
});

it('tries again when the player goes to another page', () => {
  const { rerender } = render(<LoadBoundary page="#/learn" children={<Broken />} />);
  rerender(<LoadBoundary page="#/learn" children={<p>Problems</p>} />);
  expect(screen.getByRole('alert')).toBeInTheDocument();
  rerender(<LoadBoundary page="#/problems" children={<p>Problems</p>} />);
  expect(screen.getByText('Problems')).toBeInTheDocument();
});
