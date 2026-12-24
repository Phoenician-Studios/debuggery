// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { firstDesign } from './design.ts';
import type { EveningReport } from './report.ts';
import type { EveningOrder, StartEvening } from './runEvening.ts';
import { useEvenings } from './useEvenings.ts';

const report: EveningReport = {
  targets: [],
  weakSpots: [],
  samples: [],
  answeredWithin: 0,
  stories: [],
  logs: [],
  tables: [],
};
const order: EveningOrder = { design: firstDesign, night: 'opening' };
const nothing: EveningOrder[] = [];

const succeed: StartEvening = () => ({ report: Promise.resolve(report), stop: vi.fn() });
const fail: StartEvening = () => ({ report: Promise.reject(new Error('no')), stop: vi.fn() });

it('plays what is on screen once, and the same design never twice', async () => {
  const start = vi.fn(succeed);
  const onScreen = [order];
  const { result, rerender } = renderHook(() => useEvenings(onScreen, start));
  await waitFor(() => expect(result.current.reportOf(order)).toBe(report));
  rerender();
  await expect(result.current.play({ night: 'opening', design: { ...firstDesign } })).resolves.toBe(
    report,
  );
  expect(start).toHaveBeenCalledOnce();
});

it('plays the same design again for another night', async () => {
  const start = vi.fn(succeed);
  const { result } = renderHook(() => useEvenings(nothing, start));
  await result.current.play(order);
  await result.current.play({ ...order, night: 'second' });
  expect(start).toHaveBeenCalledTimes(2);
});

it('says when an evening failed, and only tries again when asked', async () => {
  const start = vi.fn(succeed).mockImplementationOnce(fail);
  const onScreen = [order];
  const { result } = renderHook(() => useEvenings(onScreen, start));
  await waitFor(() => expect(result.current.hasFailed(order)).toBe(true));
  expect(start).toHaveBeenCalledOnce();
  await result.current.play(order);
  await waitFor(() => expect(result.current.reportOf(order)).toBe(report));
});

it('stops what is still playing when the player leaves', () => {
  const stop = vi.fn();
  const start: StartEvening = () => ({ report: new Promise(() => undefined), stop });
  const onScreen = [order];
  renderHook(() => useEvenings(onScreen, start)).unmount();
  expect(stop).toHaveBeenCalledOnce();
});
