import { describe, expect, it } from 'vitest';
import { simulationTimeout } from '../../test/simulationTimeout.ts';
import type { EventKind, LogEvent } from './log.ts';
import { Seats } from './seats.ts';
import { pickStories } from './stories.ts';

function storiesFrom(log: LogEvent[], seats = new Seats(2)) {
  return pickStories({
    samples: [],
    log,
    seats,
    requests: log.length,
    poorRequests: 0,
    answeredWithin: 0,
    paidForLostSeat: 0,
  });
}

const event = (at: number, kind: EventKind, customer: number, more = {}): LogEvent => ({
  at,
  kind,
  customer,
  ...more,
});

describe('pickStories', { timeout: simulationTimeout }, () => {
  it('has nothing to tell about an empty evening', () => {
    expect(storiesFrom([])).toEqual([]);
  });

  it('starts with the people who share a seat', () => {
    const seats = new Seats(2);
    seats.sell(1, 7, 60);
    seats.sell(1, 9, 61);
    const stories = storiesFrom(
      [event(60, 'got a ticket', 7), event(61, 'got a ticket', 9)],
      seats,
    );
    expect(stories.map(({ customer, headline }) => [customer, headline])).toEqual([
      [7, 'Bought row 1, seat 2'],
      [9, 'Bought the same seat, row 1, seat 2'],
    ]);
  });

  it('tells one evening in order, and mentions only waits someone would notice', () => {
    const [story] = storiesFrom([
      event(0, 'arrived', 3),
      event(0.4, 'saw the map', 3, { took: 0.4 }),
      event(9, 'got the seat', 3, { seat: 0, took: 2.8 }),
      event(9.5, 'arrived', 4),
      event(70, 'walked away', 3),
    ]);
    expect(story).toEqual({
      customer: 3,
      headline: 'Got a seat and never paid',
      moments: [
        { at: '19:00:00', text: 'Opened the page.' },
        { at: '19:00:00', text: 'Saw the seat map.' },
        { at: '19:00:09', text: 'Got row 1, seat 1 after 3 seconds.' },
        { at: '19:01:10', text: 'Closed the page without paying.' },
      ],
    });
  });

  it('tells a full server from one that never answered', () => {
    const [story] = storiesFrom([
      event(1, 'request failed', 3, { took: 0.05 }),
      event(9, 'request failed', 3, { took: 5 }),
      event(9, 'gave up', 3),
    ]);
    expect(story?.moments.map(({ text }) => text)).toEqual([
      'Was turned away, the server was full.',
      'Got no response in 5 seconds.',
      'Gave up and left.',
    ]);
  });

  it('tells a seat that went first from one that an old map still showed', () => {
    const [story] = storiesFrom([
      event(10, 'seat was taken', 1, { seat: 0, wasGone: false }),
      event(30, 'seat was taken', 1, { seat: 1, wasGone: true }),
    ]);
    expect(story?.moments.map(({ text }) => text)).toEqual([
      'Picked row 1, seat 1, but someone else had it by then.',
      'Picked row 1, seat 2, which was gone already when the map was sent.',
    ]);
  });

  it('picks who was refused most and who waited longest', () => {
    const stories = storiesFrom([
      event(0, 'arrived', 1),
      event(0, 'arrived', 2),
      event(5, 'let in', 1),
      event(9, 'let in', 2),
      event(10, 'seat was taken', 1, { seat: 0 }),
    ]);
    expect(stories.map(({ customer, headline }) => [customer, headline])).toEqual([
      [1, 'Kept losing the seat to someone faster'],
      [2, 'Waited longest to be let in'],
    ]);
  });
});
