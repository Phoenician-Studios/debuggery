import { describe, expect, it } from 'vitest';
import { drawCurves, spreadLabels, stepsShown } from './curves.ts';
import { describeSteps, describeTime, growths } from './growth.ts';

const stepsOf = (id: string, n: number) =>
  growths.find((growth) => growth.id === id)?.log10Steps(n) ?? NaN;

describe('describeSteps', () => {
  it.each([
    ['constant', 1000, '1'],
    ['logarithmic', 1000, '10'],
    ['linearithmic', 1024, '10,240'],
    ['quadratic', 1000, '1 million'],
    ['quadratic', 100_000, '10 billion'],
    ['quadratic', 1_000_000, '1 trillion'],
    ['exponential', 10, '1,024'],
    ['exponential', 1000, 'a number with 302 digits'],
  ])('writes %s for %d items', (id, n, text) => {
    expect(describeSteps(stepsOf(id, n))).toBe(text);
  });
});

describe('describeTime', () => {
  it.each([
    [0, '< 1 ms'],
    [6, '10 ms'],
    [8, '1 second'],
    [10, '1.7 minutes'],
    [12, '2.8 hours'],
    [14, '12 days'],
    [16, '3.2 years'],
    [23, '32 million years'],
    [30, 'longer than the universe has existed'],
  ])('says how long 10^%d steps take', (log10Steps, text) => {
    expect(describeTime(log10Steps)).toBe(text);
  });
});

describe('drawCurves', () => {
  const size = { width: 100, height: 50 };

  it.each([5, 10, 1_000_000])('only lets the two dearest costs leave at %d items', (n) => {
    const leaving = drawCurves(n, size).filter(({ leavesTop }) => leavesTop);
    expect(leaving.map(({ growth }) => growth.id)).toEqual(['quadratic', 'exponential']);
    for (const { end } of leaving) expect(end.y).toBeCloseTo(0);
  });

  it('puts the others at the right edge, as high as their steps', () => {
    const linear = drawCurves(10, size).find(({ growth }) => growth.id === 'linear');
    expect(linear?.end.x).toBe(100);
    expect(linear?.end.y).toBeCloseTo(50 - (10 / stepsShown(10)) * 50);
  });
});

describe('spreadLabels', () => {
  it('leaves labels alone when they have room', () => {
    expect(spreadLabels([0, 20, 40], 10, 100)).toEqual([0, 20, 40]);
  });

  it('pushes close ones apart', () => {
    expect(spreadLabels([0, 2, 3], 10, 100)).toEqual([0, 10, 20]);
  });

  it('pushes back from the limit', () => {
    expect(spreadLabels([80, 98, 99], 10, 100)).toEqual([80, 90, 100]);
  });

  it('has nothing to do without labels', () => {
    expect(spreadLabels([], 10, 100)).toEqual([]);
  });
});
