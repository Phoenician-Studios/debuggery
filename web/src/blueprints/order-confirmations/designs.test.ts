import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import { sale, weekday, type Afternoon } from './afternoon.ts';
import { firstDesign, type Design } from './design.ts';
import { simulate } from './simulate.ts';
import { checkTargets, type TargetId } from './targets.ts';
import { findWeakSpots, type WeakSpotId } from './weakSpots.ts';

const outbox: Design = {
  beforeAnswer: 'order-and-stock',
  handover: 'outbox',
  workers: 16,
  acknowledge: 'after',
  onFailure: 'set-aside',
  onRepeat: 'key',
};
const sweep: Design = { ...outbox, handover: 'sweep' };

function play(design: Design, afternoon: Afternoon) {
  const outcome = simulate(design, afternoon);
  const targets = checkTargets(design, outcome);
  return {
    missed: targets.filter(({ isMet }) => !isMet).map(({ id }) => id),
    broke: findWeakSpots(outcome, targets).map(({ id }) => id),
  };
}

const works = { missed: [], broke: [] };

describe('the plant shop', { timeout: simulationTimeout }, () => {
  it('starts from a design that loses confirmations and can’t check people out', () => {
    expect(play(firstDesign, weekday)).toEqual({
      missed: ['none-lost', 'checkout'],
      broke: ['dropped jobs', 'mail provider'],
    });
  });

  describe.each([
    ['an outbox', outbox],
    ['a search for missed orders', sweep],
  ])('with %s', (_name, design) => {
    it('works on a normal afternoon and in the sale', () => {
      expect(play(design, weekday)).toEqual(works);
      expect(play(design, sale)).toEqual(works);
    });

    it.each([1, 2])('holds up whoever comes, crowd %i', (seed) => {
      expect(play(design, { ...weekday, seed })).toEqual(works);
      expect(play(design, { ...sale, seed })).toEqual(works);
    });

    it.each<Design['onRepeat']>(['nothing', 'check'])(
      'sends some emails twice in the sale when a repeat gets %s',
      (onRepeat) => {
        expect(play({ ...design, onRepeat }, sale)).toEqual({
          missed: ['no-extras'],
          broke: ['repeats'],
        });
      },
    );
  });

  it.each<[string, Partial<Design>, TargetId[], WeakSpotId[]]>([
    [
      'everything in the checkout',
      { beforeAnswer: 'everything' },
      ['none-lost', 'checkout'],
      ['dropped jobs', 'mail provider'],
    ],
    ['the stock on the queue', { beforeAnswer: 'order-only' }, ['stock'], ['stock']],
    ['the job sent before the order', { handover: 'send-first' }, ['no-extras'], ['handover']],
    ['three workers', { workers: 3 }, ['confirmation'], ['workers']],
    ['jobs acknowledged first', { acknowledge: 'before' }, ['none-lost'], ['dropped jobs']],
    ['no second try', { onFailure: 'drop' }, ['none-lost'], ['dropped jobs']],
    ['far too many workers', { workers: 40 }, ['budget'], []],
  ])('fails with %s', (_name, change, missed, broke) => {
    expect(play({ ...outbox, ...change }, weekday)).toEqual({ missed, broke });
  });

  it.each<[string, Partial<Design>, TargetId[], WeakSpotId]>([
    ['a job sent after the order', { handover: 'save-first' }, ['none-lost'], 'handover'],
    ['too few workers', { workers: 8 }, ['confirmation'], 'workers'],
    [
      'failed jobs back at the front',
      { onFailure: 'at-once' },
      ['none-lost', 'confirmation'],
      'broken job',
    ],
  ])('only shows in the sale that there was %s', (_name, change, missed, spot) => {
    const design = { ...outbox, ...change };
    expect(play(design, weekday)).toEqual(works);
    expect(play(design, sale)).toEqual({ missed, broke: [spot] });
  });

  it('loses the jobs of workers that crash after acknowledging them', () => {
    const { log } = simulate({ ...outbox, acknowledge: 'before' }, sale);
    expect(log.countOf('job lost in crash')).toBe(8);
    expect(simulate(outbox, sale).log.countOf('job lost in crash')).toBe(0);
  });

  it('doesn’t call an order lost while its jobs can still be set aside', () => {
    // The search sends jobs again that are only late, so an order's jobs fail more than five times.
    const late = { ...sweep, workers: 11 };
    expect(simulate(late, sale).orders.some(({ invoiceFailures }) => invoiceFailures > 5)).toBe(
      true,
    );
    expect(play(late, sale)).toEqual({ missed: ['confirmation'], broke: ['workers'] });
  });

  it('calls an order lost when it goes round for good', () => {
    const { lost } = simulate({ ...sweep, acknowledge: 'before' }, sale);
    expect(lost.length).toBeGreaterThan(0);
    expect(lost.every(({ isBroken }) => isBroken)).toBe(true);
  });

  it('sets aside exactly the orders whose invoice can’t be made', () => {
    const { orders } = simulate(outbox, sale);
    const setAside = orders.filter(({ isSetAside }) => isSetAside);
    expect(setAside.length).toBeGreaterThan(20);
    expect(setAside.every(({ isBroken }) => isBroken)).toBe(true);
  });

  it('gives the same afternoon every time', () => {
    const [first, again] = [1, 2].map(() => simulate(outbox, weekday));
    expect(again?.samples).toEqual(first?.samples);
    expect(again?.log.lines).toEqual(first?.log.lines);
  });
});
