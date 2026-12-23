// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LineChart } from './LineChart.tsx';

afterEach(cleanup);

const shared = {
  title: 'Seats sold',
  format: String,
  times: ['19:00', '19:30', '20:00'] as const,
  points: [
    { at: 10, value: 2 },
    { at: 20, value: 8 },
    { at: 30, value: 5 },
  ],
};

describe('LineChart', () => {
  it('shows the value at the moment picked, and the peak in its label', () => {
    render(<LineChart {...shared} now={30} />);
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Seats sold over the evening. The highest was 8.',
    );
  });

  it('compares the peak with the run before', () => {
    render(<LineChart {...shared} now={10} before={[{ at: 10, value: 40 }]} />);
    expect(screen.getByRole('img')).toHaveAccessibleName(/8, and 40 the run before\.$/);
  });

  it('can draw an evening with nothing in it', () => {
    render(<LineChart {...shared} points={[]} now={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
  });
});
