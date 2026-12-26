// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useTimeLoading } from './useTimeLoading.ts';

let now = 0;

beforeEach(() => {
  now = 5_000;
  vi.spyOn(performance, 'now').mockImplementation(() => now);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function StandIn() {
  return <output>{useTimeLoading()}</output>;
}

const shownTime = () => screen.getByRole('status').textContent;

it('starts at zero', () => {
  render(<StandIn />);
  expect(shownTime()).toBe('0');
});

it('counts on when one stand-in replaces another, however often', () => {
  const { rerender } = render(<StandIn key="code" />);
  now += 150;
  rerender(<StandIn key="content" />);
  expect(shownTime()).toBe('150');
  now += 100;
  rerender(<StandIn key="more" />);
  expect(shownTime()).toBe('250');
});

it('starts over for the next page', () => {
  render(<StandIn />).unmount();
  now += 60_000;
  render(<StandIn />);
  expect(shownTime()).toBe('0');
});
