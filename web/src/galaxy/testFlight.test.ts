// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { chartGalaxies } from './chart.ts';
import { chartedGalaxies } from './galaxies.ts';
import { routeThrough, startTestFlight, type Landing } from './testFlight.ts';

vi.mock('./sky/skyRenderer.ts', () => ({ createSkyRenderer: () => ({ draw: vi.fn() }) }));

const level = { id: 'only', difficulty: 'easy', language: 'javascript', topics: [] } as const;
const chart = chartGalaxies(chartedGalaxies, [level]);

function takeOff() {
  const onLanding = vi.fn<(landing: Landing) => void>();
  const stop = startTestFlight({
    canvas: document.createElement('canvas'),
    size: { width: 390, height: 844 },
    detail: 0.01,
    chart,
    onLanding,
  });
  return { onLanding, stop };
}

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('visits every kind of view, and only the universe when there are no Levels', () => {
  expect(routeThrough(chart).map(({ kind }) => kind)).toEqual([
    'universe',
    'galaxy',
    'constellation',
    'star',
    'galaxy',
  ]);
  expect(routeThrough([])).toEqual([{ kind: 'universe' }]);
});

it('times the frames of the whole flight and reports once', () => {
  const { onLanding } = takeOff();
  vi.advanceTimersByTime(12_000);
  expect(onLanding).toHaveBeenCalledOnce();
  const landing = onLanding.mock.lastCall?.[0];
  expect(landing?.wasDrawn).toBe(true);
  expect(landing?.frames.length).toBeGreaterThan(400);
  expect(landing?.frames.every((milliseconds) => milliseconds === 16)).toBe(true);
});

it('reports nothing once it is called off', () => {
  const { onLanding, stop } = takeOff();
  vi.advanceTimersByTime(1000);
  stop();
  vi.advanceTimersByTime(12_000);
  expect(onLanding).not.toHaveBeenCalled();
});
