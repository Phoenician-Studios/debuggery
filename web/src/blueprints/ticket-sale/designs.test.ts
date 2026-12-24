import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { firstDesign, type Design } from './design.ts';
import { openingNight, secondNight, type Evening } from './evening.ts';
import { simulate } from './simulate.ts';
import { checkTargets, type TargetId } from './targets.ts';

/** Lets people in slowly, so a few small machines are enough. */
const waitingRoom: Design = {
  servers: 4,
  database: 'small',
  mapAgeSeconds: 2,
  claim: 'save-if-free',
  holdMinutes: 9,
  letInPerMinute: 400,
};

/** Lets everyone in at once, and pays for the machines that takes. */
const openDoors: Design = {
  ...waitingRoom,
  servers: 8,
  database: 'medium',
  letInPerMinute: null,
};

function missed(design: Design, evening: Evening): TargetId[] {
  return checkTargets(design, simulate(design, evening))
    .filter(({ isMet }) => !isMet)
    .map(({ id }) => id);
}

describe('the ticket sale', { timeout: simulationTimeout }, () => {
  it("starts from a design that sells a seat twice, can't answer and doesn't sell out", () => {
    expect(missed(firstDesign, openingNight)).toEqual(['one-ticket-per-seat', 'answers', 'sells']);
  });

  it.each([
    ['a waiting room', waitingRoom],
    ['open doors', openDoors],
  ])('can be solved with %s, on both nights', (_name, design) => {
    expect(missed(design, openingNight)).toEqual([]);
    expect(missed(design, secondNight)).toEqual([]);
  });

  it.each<[string, Design, Partial<Design>, TargetId[]]>([
    ['one server', waitingRoom, { servers: 1 }, ['answers']],
    ['read, then save', waitingRoom, { claim: 'check-then-save' }, ['one-ticket-per-seat']],
    ['one claim at a time', waitingRoom, { claim: 'one-at-a-time' }, ['answers']],
    ['too short a hold', waitingRoom, { holdMinutes: 7 }, ['keeps-paid-seats']],
    ['a very long hold', waitingRoom, { holdMinutes: 30 }, ['sells']],
    ['a hold that never ends', waitingRoom, { holdMinutes: null }, ['sells']],
    ['letting people in too slowly', waitingRoom, { letInPerMinute: 60 }, ['sells']],
    ['letting people in too fast', waitingRoom, { letInPerMinute: 2000 }, ['answers']],
    ['open doors and too few servers', openDoors, { servers: 5 }, ['answers']],
    ['open doors and a small database', openDoors, { database: 'small' }, ['answers']],
    ['open doors and a map that is always read', openDoors, { mapAgeSeconds: 0 }, ['answers']],
    ['open doors and an old map', openDoors, { mapAgeSeconds: 60 }, ['answers']],
    ['open doors and the largest database', openDoors, { database: 'large' }, ['budget']],
  ])('fails with %s', (_name, solution, change, expected) => {
    expect(missed({ ...solution, ...change }, openingNight)).toEqual(expected);
  });

  describe.each([
    ['a waiting room', waitingRoom],
    ['open doors', openDoors],
  ])('with %s', (_name, design) => {
    it.each([1, 2, 3])('holds up whoever comes, crowd %i', (seed) => {
      expect(missed(design, { ...openingNight, seed })).toEqual([]);
      expect(missed(design, { ...secondNight, seed })).toEqual([]);
    });
  });

  it.each([8, 12, 20])('is fine with a seat kept for %i minutes', (holdMinutes) => {
    expect(missed({ ...waitingRoom, holdMinutes }, openingNight)).toEqual([]);
  });

  it.each([8, 12])('is fine with open doors and a seat kept for %i minutes', (holdMinutes) => {
    expect(missed({ ...openDoors, holdMinutes }, openingNight)).toEqual([]);
    expect(missed({ ...openDoors, holdMinutes }, secondNight)).toEqual([]);
  });

  it('can’t keep a seat for 20 minutes with open doors, because the others have left by then', () => {
    expect(missed({ ...openDoors, holdMinutes: 20 }, openingNight)).toEqual(['sells']);
  });

  it('only shows on the second night that there was no spare server', () => {
    const noSpare = { ...waitingRoom, servers: 2 };
    expect(missed(noSpare, openingNight)).toEqual([]);
    expect(missed(noSpare, secondNight)).toEqual(['answers']);
  });

  it('gives the same evening every time', () => {
    const [first, again] = [1, 2].map(() => simulate(waitingRoom, openingNight));
    expect(again?.log).toEqual(first?.log);
    expect(again?.samples).toEqual(first?.samples);
  });
});
