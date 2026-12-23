import { expect, it } from 'vitest';
import { FramePacer } from './framePacer.ts';

function pace(pacer: FramePacer, milliseconds: number, frames: number) {
  return Array.from({ length: frames }, () => pacer.isTooSlow(milliseconds)).filter(Boolean).length;
}

it('stays at full resolution while frames are quick', () => {
  const pacer = new FramePacer();
  expect(pace(pacer, 16, 100)).toBe(0);
  expect(pacer.resolution).toBe(1);
});

it('steps down while frames are slow, but only so far', () => {
  const pacer = new FramePacer();
  expect(pace(pacer, 40, 18)).toBe(1);
  expect(pacer.resolution).toBe(0.75);
  pace(pacer, 40, 200);
  expect(pacer.resolution).toBe(0.5);
});

it('ignores the gap left by a hidden tab', () => {
  const pacer = new FramePacer();
  pace(pacer, 5000, 50);
  expect(pacer.resolution).toBe(1);
});
