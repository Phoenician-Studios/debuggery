import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import type { Design } from './design.ts';
import { customersOf, openingNight, secondNight } from './evening.ts';
import { crowdLimits, eveningOf, firstCrowd, type OwnCrowd } from './ownCrowd.ts';
import { ticketSaleFormat } from './sessionFormat.ts';
import { simulate } from './simulate.ts';
import { checkTargets } from './targets.ts';
import { crowdWording } from './wording.ts';

const isAllowed = (change: Partial<OwnCrowd>) =>
  ticketSaleFormat.ownCrowd?.safeParse({ ...firstCrowd, ...change }).success;

describe('the limits of a crowd', () => {
  it.each(['people', 'halfWithinSeconds', 'serverStopsAtMinute'] as const)(
    'holds %s between the lowest and the highest number',
    (setting) => {
      const { min, max } = crowdLimits[setting];
      expect(isAllowed({ [setting]: min })).toBe(true);
      expect(isAllowed({ [setting]: max })).toBe(true);
      expect(isAllowed({ [setting]: min - 1 })).toBe(false);
      expect(isAllowed({ [setting]: max + 1 })).toBe(false);
      expect(isAllowed({ [setting]: min + 0.5 })).toBe(false);
    },
  );

  it('lets every server keep running, but needs the other two numbers', () => {
    expect(isAllowed({ serverStopsAtMinute: null })).toBe(true);
    expect(ticketSaleFormat.ownCrowd?.safeParse({ ...firstCrowd, people: null }).success).toBe(
      false,
    );
  });
});

describe('the evening of a crowd', { timeout: simulationTimeout }, () => {
  it('keeps the two set nights as they are', () => {
    expect(eveningOf('first')).toBe(openingNight);
    expect(eveningOf('second')).toBe(secondNight);
  });

  it('starts from the first night', () => {
    expect(eveningOf({ ownCrowd: firstCrowd })).toEqual(openingNight);
  });

  it('has as many people as asked for, half of them in time', () => {
    const ownCrowd = { people: 6000, halfWithinSeconds: 30, serverStopsAtMinute: 5 };
    const evening = eveningOf({ ownCrowd });
    const customers = customersOf(evening);
    expect(customers).toHaveLength(6000);
    const early = customers.filter(({ arrivesAt }) => arrivesAt <= 30).length;
    expect(early / 6000).toBeCloseTo(0.5, 1);
    expect(evening.serverStopsAtMinute).toBe(5);
  });

  // Otherwise the results would blame the design for people who never came.
  it.each([
    ['the smallest and slowest', crowdLimits.people.min, crowdLimits.halfWithinSeconds.max],
    ['the smallest and fastest', crowdLimits.people.min, crowdLimits.halfWithinSeconds.min],
    ['the largest and fastest', crowdLimits.people.max, crowdLimits.halfWithinSeconds.min],
  ])('can still meet every target with %s crowd', (_name, people, halfWithinSeconds) => {
    const design: Design = {
      servers: 4,
      database: 'small',
      mapAgeSeconds: 2,
      claim: 'save-if-free',
      holdMinutes: 9,
      letInPerMinute: 400,
    };
    const ownCrowd = { people, halfWithinSeconds, serverStopsAtMinute: null };
    const targets = checkTargets(design, simulate(design, eveningOf({ ownCrowd })));
    expect(targets.filter(({ isMet }) => !isMet)).toEqual([]);
  });
});

it('describes a crowd in one line', () => {
  expect(crowdWording(firstCrowd)).toBe('20,000 people · half within 90 s · no server stops');
  expect(crowdWording({ ...firstCrowd, serverStopsAtMinute: 3 })).toMatch(
    /a server stops after 3 min$/,
  );
});
