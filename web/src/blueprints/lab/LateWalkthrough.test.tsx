// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../test/axe.ts';
import { LateWalkthrough } from './LateWalkthrough.tsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const Walkthrough = () => <h2>How to think it through</h2>;

it('downloads nothing before the first run', () => {
  const load = vi.fn(() => Promise.resolve(Walkthrough));
  render(<LateWalkthrough load={load} hasRun={false} isSolved={false} />);
  expect(load).not.toHaveBeenCalled();
});

it('downloads after a run, and shows once the lab is solved', async () => {
  const load = vi.fn(() => Promise.resolve(Walkthrough));
  const { container, rerender } = render(<LateWalkthrough load={load} hasRun isSolved={false} />);
  expect(load).toHaveBeenCalledOnce();
  expect(container).toBeEmptyDOMElement();

  rerender(<LateWalkthrough load={load} hasRun isSolved />);
  expect(await screen.findByRole('heading')).toHaveTextContent('How to think it through');
  await expectNoAxeViolations(container);
});

it('says so when it can’t be downloaded', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const load = () => Promise.reject(new Error('offline'));
  const { container } = render(<LateWalkthrough load={load} hasRun isSolved />);
  expect(await screen.findByText(/^How to think it through didn’t load\./)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
