import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { firstDesign, type Design } from './design.ts';
import { openingNight } from './evening.ts';
import { simulate, type Outcome, type Sample } from './simulate.ts';
import { timings } from './timings.ts';

const calm: Design = {
  servers: 4,
  database: 'small',
  mapAgeSeconds: 2,
  claim: 'save-if-free',
  holdMinutes: 9,
  letInPerMinute: 400,
};

const total = ({ samples }: Outcome, value: (sample: Sample) => number) =>
  samples.reduce((sum, sample) => sum + value(sample), 0);

describe('what an evening measures', { timeout: simulationTimeout }, () => {
  const calmEvening = simulate(calm, openingNight);
  const firstEvening = simulate(firstDesign, openingNight);

  it('counts everyone who comes', () => {
    const arrived = calmEvening.log.filter(({ kind }) => kind === 'arrived').length;
    expect(total(calmEvening, ({ arrivals }) => arrivals)).toBe(arrived);
  });

  it('says how long most requests take', () => {
    expect(calmEvening.answeredWithin).toBeGreaterThan(timings.serverWork);
    expect(calmEvening.answeredWithin).toBeLessThan(0.2);
  });

  it('never calls a site fast for turning people away quickly', () => {
    expect(firstEvening.answeredWithin).toBe(timings.patience);
    expect(firstEvening.samples[0]?.answeredWithin).toBe(timings.patience);
  });

  it('counts the maps that came from a copy', () => {
    const sent = total(calmEvening, ({ mapsSent }) => mapsSent);
    const fromCopy = total(calmEvening, ({ mapsFromCopy }) => mapsFromCopy);
    expect(fromCopy).toBeGreaterThan(sent / 2);
    expect(fromCopy).toBeLessThan(sent);
    expect(total(firstEvening, ({ mapsFromCopy }) => mapsFromCopy)).toBe(0);
  });
});
