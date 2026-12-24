// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { LevelSteps } from './LevelSteps.tsx';

afterEach(cleanup);

it('only offers to write a fix on a Level that can run one', () => {
  const { rerender } = render(<LevelSteps isScored stage="pick-the-fix" canWriteFix />);
  expect(screen.getByText(/Write the fix yourself or pick one/)).toBeInTheDocument();
  rerender(<LevelSteps isScored stage="pick-the-fix" canWriteFix={false} />);
  expect(screen.queryByText(/Write the fix/)).not.toBeInTheDocument();
});

it('marks the first step as done once the line is found', () => {
  render(<LevelSteps isScored stage="pick-the-fix" canWriteFix />);
  const [find, fix] = screen.getAllByRole('listitem');
  expect(find).toHaveTextContent('Find the line with the bug Done');
  expect(fix).toHaveAttribute('aria-current', 'step');
});

it('only gives a Probe a price in a scored round', () => {
  const { rerender } = render(<LevelSteps stage="find-the-line" canWriteFix isScored />);
  expect(screen.getByText(/for 10 points/)).toBeInTheDocument();
  rerender(<LevelSteps stage="find-the-line" canWriteFix isScored={false} />);
  expect(screen.queryByText(/points/)).not.toBeInTheDocument();
});
