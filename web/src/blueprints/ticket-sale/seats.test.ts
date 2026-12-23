import { describe, expect, it } from 'vitest';
import { Seats } from './seats.ts';

describe('Seats', () => {
  it('lists the free seats best first, without the held and the sold ones', () => {
    const seats = new Seats(4);
    seats.hold(1, 7, 0);
    seats.sell(2, 8, 20);
    expect(seats.free()).toEqual([0, 3]);
  });

  it('leaves a list it handed out alone', () => {
    const seats = new Seats(2);
    const before = seats.free();
    seats.hold(0, 7, 0);
    expect(before).toEqual([0, 1]);
    expect(seats.free()).toEqual([1]);
  });

  it('frees a seat when its hold runs out', () => {
    const seats = new Seats(1);
    seats.hold(0, 7, 5);
    expect(seats.release(0, 7, 5)).toBe(true);
    expect(seats.isFree(0)).toBe(true);
  });

  it('keeps a seat that was paid for, or held again since', () => {
    const seats = new Seats(2);
    seats.hold(0, 7, 5);
    seats.sell(0, 7, 20);
    seats.hold(1, 7, 5);
    seats.hold(1, 7, 9);
    expect(seats.release(0, 7, 5)).toBe(false);
    expect(seats.release(1, 7, 5)).toBe(false);
    expect(seats.free()).toEqual([]);
  });

  it('counts a seat with two tickets once, and one customer paying twice as one ticket', () => {
    const seats = new Seats(2);
    seats.sell(0, 7, 20);
    seats.sell(0, 7, 20);
    seats.sell(0, 8, 20);
    expect(seats.ticketsFor(0).map(({ customer }) => customer)).toEqual([7, 8]);
    expect(seats.sold).toBe(1);
    expect(seats.isSoldOut).toBe(false);
    seats.sell(1, 9, 20);
    expect(seats.isSoldOut).toBe(true);
  });
});
