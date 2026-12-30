import { expect, it } from 'vitest';
import { RestPacer } from './restPacer.ts';

function watch(pacer: RestPacer, frames: readonly number[], wasHidden = false) {
  for (const milliseconds of frames) pacer.watch(milliseconds, wasHidden);
  return pacer.isStill;
}
const times = (count: number, milliseconds: number) =>
  Array.from({ length: count }, () => milliseconds);

it('keeps the sky moving while frames come in time', () => {
  // At rest the map draws 30 pictures a second, and some phones that save battery a few less.
  expect(watch(new RestPacer(), times(500, 33))).toBe(false);
  expect(watch(new RestPacer(), times(500, 66))).toBe(false);
});

it('takes no notice of a few slow frames', () => {
  const hiccup = [...times(5, 400), 33];
  expect(watch(new RestPacer(), [...hiccup, ...hiccup, ...hiccup])).toBe(false);
});

it.each([140, 330, 2000])('goes still after six frames of %i ms in a row', (milliseconds) => {
  const pacer = new RestPacer();
  expect(watch(pacer, times(5, milliseconds))).toBe(false);
  expect(watch(pacer, [milliseconds])).toBe(true);
});

it('stays still once it is', () => {
  const pacer = new RestPacer();
  watch(pacer, times(6, 140));
  expect(watch(pacer, times(100, 16))).toBe(true);
});

it('doesn’t count the time a tab was hidden', () => {
  expect(watch(new RestPacer(), times(20, 60_000), true)).toBe(false);
});
