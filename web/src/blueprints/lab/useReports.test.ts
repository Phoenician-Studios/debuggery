// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Report } from './report.ts';
import type { RunOrder, StartRun } from './startRun.ts';
import { useReports } from './useReports.ts';

interface Design {
  servers: number;
}

const report: Report = {
  targets: [],
  weakSpots: [],
  samples: [],
  answeredWithin: 0,
  logs: [],
  tables: [],
};
const order: RunOrder<Design> = { design: { servers: 1 }, rush: 'first' };
const nothing: RunOrder<Design>[] = [];

const succeed: StartRun<Design, Report> = () => ({
  report: Promise.resolve(report),
  stop: vi.fn(),
});
const fail: StartRun<Design, Report> = () => ({
  report: Promise.reject(new Error('no')),
  stop: vi.fn(),
});

it('plays what is on screen once, and the same design never twice', async () => {
  const start = vi.fn(succeed);
  const onScreen = [order];
  const { result, rerender } = renderHook(() => useReports(onScreen, start));
  await waitFor(() => expect(result.current.reportOf(order)).toBe(report));
  rerender();
  await expect(result.current.play({ rush: 'first', design: { servers: 1 } })).resolves.toBe(
    report,
  );
  expect(start).toHaveBeenCalledOnce();
});

it('plays the same design again for another rush', async () => {
  const start = vi.fn(succeed);
  const { result } = renderHook(() => useReports(nothing, start));
  await result.current.play(order);
  await result.current.play({ ...order, rush: 'second' });
  expect(start).toHaveBeenCalledTimes(2);
});

it('plays every crowd of the player’s own once', async () => {
  interface Crowd {
    people: number;
    seconds: number;
  }
  const start = vi.fn<StartRun<Design, Report, Crowd>>(() => ({
    report: Promise.resolve(report),
    stop: vi.fn(),
  }));
  const none: RunOrder<Design, Crowd>[] = [];
  const { result } = renderHook(() => useReports(none, start));
  const play = (ownCrowd: Crowd) => result.current.play({ ...order, rush: { ownCrowd } });
  await play({ people: 100, seconds: 9 });
  await play({ seconds: 9, people: 100 });
  expect(start).toHaveBeenCalledOnce();
  await play({ people: 101, seconds: 9 });
  expect(start).toHaveBeenCalledTimes(2);
});

it('says when a rush failed, and only tries again when asked', async () => {
  const start = vi.fn(succeed).mockImplementationOnce(fail);
  const onScreen = [order];
  const { result } = renderHook(() => useReports(onScreen, start));
  await waitFor(() => expect(result.current.hasFailed(order)).toBe(true));
  expect(start).toHaveBeenCalledOnce();
  await result.current.play(order);
  await waitFor(() => expect(result.current.reportOf(order)).toBe(report));
});

it('stops what is still playing when the player leaves', () => {
  const stop = vi.fn();
  const start: StartRun<Design, Report> = () => ({ report: new Promise(() => undefined), stop });
  const onScreen = [order];
  renderHook(() => useReports(onScreen, start)).unmount();
  expect(stop).toHaveBeenCalledOnce();
});
