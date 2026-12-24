// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { MapControls } from './MapControls.tsx';

afterEach(cleanup);

function renderControls() {
  const onZoom = vi.fn();
  const onReset = vi.fn();
  const { container } = render(<MapControls onZoom={onZoom} onReset={onReset} />);
  return { onZoom, onReset, container };
}

it('zooms both ways and puts the view back', async () => {
  const user = userEvent.setup();
  const { onZoom, onReset } = renderControls();

  await user.click(screen.getByRole('button', { name: 'Zoom in' }));
  await user.click(screen.getByRole('button', { name: 'Zoom out' }));
  expect(onZoom.mock.calls.map(([factor]) => factor < 1)).toEqual([true, false]);

  await user.click(screen.getByRole('button', { name: 'Fit the view again' }));
  expect(onReset).toHaveBeenCalledOnce();
});

it('opens and closes the key with its button', async () => {
  const user = userEvent.setup();
  const { container } = renderControls();
  const toggle = screen.getByRole('button', { name: 'What the symbols mean' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');

  await user.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('region', { name: 'Map key' })).toHaveTextContent(
    'Finish another galaxy first',
  );
  await expectNoAxeViolations(container);

  await user.click(toggle);
  expect(screen.queryByRole('region', { name: 'Map key' })).not.toBeInTheDocument();
});

it('closes the key with Escape', async () => {
  const user = userEvent.setup();
  renderControls();
  await user.click(screen.getByRole('button', { name: 'What the symbols mean' }));
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('region', { name: 'Map key' })).not.toBeInTheDocument();
});
