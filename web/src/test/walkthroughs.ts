import { expect } from 'vitest';
import { frameOf } from '../steps/layout.ts';
import type { Walkthrough } from '../steps/scene.ts';

/** What every drawing on the site keeps to, whatever it shows. */
export function expectGoodWalkthrough({ title, steps }: Walkthrough): void {
  expect(steps.length).toBeGreaterThanOrEqual(5);
  expect(steps.length).toBeLessThanOrEqual(8);
  // Fits a phone without its text getting too small.
  expect(frameOf({ title, steps }).width).toBeLessThanOrEqual(390);

  for (const { says, scene } of steps) {
    const { boxes, links = [], tags = [] } = scene;
    const ids = boxes.map(({ id }) => id);
    expect(new Set(ids).size, says).toBe(ids.length);
    const named = [...links.flatMap(({ from, to }) => [from, to]), ...tags.map(({ at }) => at)];
    expect(
      named.filter((id) => !ids.includes(id)),
      says,
    ).toEqual([]);
  }
}
