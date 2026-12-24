// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { LineChart } from './LineChart.tsx';

afterEach(cleanup);

const shared = {
  period: 'evening',
  title: 'Seats sold',
  format: String,
  clockTime: (seconds: number) => `19:00:${seconds}`,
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
      'Seats sold over the evening. The highest was 8 at 19:00:20.',
    );
  });

  it('compares the peak with another run', () => {
    render(
      <LineChart
        {...shared}
        now={10}
        compared={{ name: 'run 3', points: [{ at: 10, value: 40 }] }}
      />,
    );
    expect(screen.getByRole('img')).toHaveAccessibleName(
      /8 at 19:00:20, and in run 3 it was 40\.$/,
    );
  });

  it('says how much of the line went wrong', () => {
    const part = { name: 'failed', points: shared.points.map(({ at }) => ({ at, value: 1 })) };
    render(<LineChart {...shared} now={20} part={part} />);
    expect(screen.getByText('1 failed')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName(/8 at 19:00:20, with up to 1 failed\.$/);
  });

  it('numbers the moments it marks', () => {
    render(<LineChart {...shared} now={10} marks={[{ at: 15, label: '1–2' }]} />);
    expect(screen.getByText('1–2')).toHaveStyle({ left: '50%' });
  });

  it('can draw an evening with nothing in it', () => {
    render(<LineChart {...shared} points={[]} now={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByRole('img')).toHaveAccessibleName(/The highest was 0\.$/);
  });
});
