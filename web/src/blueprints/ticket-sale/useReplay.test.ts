// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useReplay } from './useReplay.ts';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

it('stays where it starts until someone plays it', () => {
  const { result } = renderHook(() => useReplay({ id: 1, sampleCount: 5, start: 2 }));
  wait(1000);
  expect(result.current).toMatchObject({ now: 2, isPlaying: false });
});

it('plays to the end, stops, and starts over the next time', () => {
  const { result } = renderHook(() => useReplay({ id: 1, sampleCount: 5, start: 2 }));
  act(() => result.current.toggle());
  expect(result.current.isPlaying).toBe(true);
  wait(1000);
  expect(result.current).toMatchObject({ now: 4, isPlaying: false });
  act(() => result.current.toggle());
  expect(result.current).toMatchObject({ now: 0, isPlaying: true });
});

it('pauses, and stops playing when someone picks a moment', () => {
  const { result } = renderHook(() => useReplay({ id: 1, sampleCount: 100, start: 0 }));
  act(() => result.current.toggle());
  wait(200);
  act(() => result.current.toggle());
  const paused = result.current.now;
  expect(paused).toBeGreaterThan(0);
  wait(200);
  expect(result.current.now).toBe(paused);

  act(() => result.current.toggle());
  act(() => result.current.show(50));
  wait(200);
  expect(result.current).toMatchObject({ now: 50, isPlaying: false });
});

it('opens another evening at its own start, without playing', () => {
  const { result, rerender } = renderHook(useReplay, {
    initialProps: { id: 1, sampleCount: 100, start: 0 },
  });
  act(() => result.current.toggle());
  rerender({ id: 2, sampleCount: 100, start: 30 });
  wait(200);
  expect(result.current).toMatchObject({ now: 30, isPlaying: false });
});

it('forgets where it was when the same number comes back for another evening', () => {
  const first = { id: 1, sampleCount: 100, start: 0 };
  const { result, rerender } = renderHook(useReplay, {
    initialProps: first as Parameters<typeof useReplay>[0],
  });
  act(() => result.current.show(80));
  act(() => result.current.toggle());
  rerender({ id: undefined, sampleCount: 0, start: 0 });
  rerender({ ...first, start: 30 });
  expect(result.current).toMatchObject({ now: 30, isPlaying: false });
});
