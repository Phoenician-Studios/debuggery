// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { LevelSteps } from './LevelSteps.tsx';

afterEach(cleanup);

it('only offers to write a fix on a Level that can run one', () => {
  const { rerender } = render(<LevelSteps stage="pick-the-fix" canWriteFix />);
  expect(screen.getByText(/Write the fix yourself or pick one/)).toBeInTheDocument();
  rerender(<LevelSteps stage="pick-the-fix" canWriteFix={false} />);
  expect(screen.queryByText(/Write the fix/)).not.toBeInTheDocument();
});

it('marks the first step as done once the line is found', () => {
  render(<LevelSteps stage="pick-the-fix" canWriteFix />);
  const [find, fix] = screen.getAllByRole('listitem');
  expect(find).toHaveTextContent('Find the line with the bug Done');
  expect(fix).toHaveAttribute('aria-current', 'step');
});
