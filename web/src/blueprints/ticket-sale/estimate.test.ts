import { describe, expect, it } from 'vitest';
import { firstDesign } from './design.ts';
import {
  closeness,
  measureLoad,
  sums,
  whyAServerDiffers,
  whyThePeakDiffers,
  type MeasuredLoad,
} from './estimate.ts';
import { openingNight } from './evening.ts';
import { simulate, type Sample } from './simulate.ts';

const sample = (at: number, load: Partial<Sample>) => ({ at, ...load }) as Sample;
const asExpected: MeasuredLoad = { ...sums, busy: 1 };

it('adds up the crowd in the brief', () => {
  const early = openingNight.crowds.reduce((sum, { people }) => sum + people / 2, 0);
  expect(sums.people).toBe(early);
  expect(sums.withinSeconds).toBe((openingNight.crowds[0]?.halfWithinMinutes ?? 0) * 60);
  expect(sums).toMatchObject({ peak: 222, perServer: 60 });
});

it.each([
  [49, 'too low'],
  [50, 'close'],
  [200, 'close'],
  [201, 'too high'],
])('calls %i for 100 %s', (estimate, expected) => {
  expect(closeness(estimate, 100)).toBe(expected);
});

describe('what an evening measures', () => {
  it('takes the busiest ten seconds, and the best a server did', () => {
    const samples = [
      sample(10, { requests: 900, requestsWorkedOn: 800, serversUp: 2, serversBusy: 0.8 }),
      sample(20, { requests: 2000, requestsWorkedOn: 600, serversUp: 1, serversBusy: 1 }),
    ];
    expect(measureLoad(samples)).toEqual({ peak: 200, perServer: 60, busy: 1 });
  });

  it('is nothing when no server is up', () => {
    const samples = [
      sample(10, { requests: 0, requestsWorkedOn: 0, serversUp: 0, serversBusy: 0 }),
    ];
    expect(measureLoad(samples)).toEqual({ peak: 0, perServer: 0, busy: 0 });
  });

  it('never counts the requests a full server turned away as its work', () => {
    const { perServer } = measureLoad(simulate(firstDesign, openingNight).samples);
    expect(perServer).toBeLessThan(sums.perServer * 1.3);
  });
});

describe('why a run differs from the sum', () => {
  it('says nothing when they agree', () => {
    expect(whyThePeakDiffers(asExpected, firstDesign)).toBeNull();
    expect(whyAServerDiffers(asExpected)).toBeNull();
  });

  it('explains a higher peak by people who come back', () => {
    expect(whyThePeakDiffers({ ...asExpected, peak: 600 }, firstDesign)).toMatch(/looks again/);
  });

  it('explains a peak that the waiting room decided', () => {
    const design = { ...firstDesign, letInPerMinute: 400 };
    expect(whyThePeakDiffers(asExpected, design)).toMatch(/waiting room/);
  });

  it('explains a server that did more than the sum', () => {
    expect(whyAServerDiffers({ ...asExpected, perServer: 86 })).toMatch(/quicker/);
  });

  it('tells a server with time left from one that waits', () => {
    expect(whyAServerDiffers({ ...asExpected, perServer: 30, busy: 0.4 })).toMatch(/time left/);
    expect(whyAServerDiffers({ ...asExpected, perServer: 30 })).toMatch(/waits for the database/);
  });
});
