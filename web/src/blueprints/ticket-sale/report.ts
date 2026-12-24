import type { LogLine } from '../../incidents/recording.ts';
import type { Design } from './design.ts';
import type { Evening } from './evening.ts';
import type { EventKind, LogEvent } from './log.ts';
import { simulate, type Outcome, type Sample } from './simulate.ts';
import { pickStories, type Story } from './stories.ts';
import { checkTargets, seatsSoldTwice, type TargetResult } from './targets.ts';
import { findWeakSpots, type WeakSpot } from './weakSpots.ts';
import { clockTime, seatCode } from './words.ts';

export interface Table {
  name: string;
  about: string;
  columns: string[];
  rows: (string | number | null)[][];
}

/** Everything the page shows about one evening. Small and plain, so a Worker can send it. */
export interface EveningReport {
  targets: TargetResult[];
  weakSpots: WeakSpot[];
  samples: Sample[];
  /** 95 of 100 requests took this many seconds or less. */
  answeredWithin: number;
  stories: Story[];
  logs: LogLine[];
  tables: Table[];
}

const linesOfEachKind = 4;
const rowsShown = 12;

const lineFor: Record<EventKind, Pick<LogLine, 'level' | 'message'>> = {
  arrived: { level: 'info', message: 'visitor arrived' },
  'let in': { level: 'info', message: 'let in from the waiting room' },
  'saw the map': { level: 'info', message: 'seat map sent' },
  'got the seat': { level: 'info', message: 'seat held' },
  'seat was taken': { level: 'warn', message: 'claim refused, seat already held' },
  'no seats free': { level: 'info', message: 'seat map sent, no free seats' },
  'request failed': { level: 'error', message: 'request failed' },
  'walked away': { level: 'info', message: 'page closed without paying' },
  'hold ran out': { level: 'info', message: 'hold expired, seat free again' },
  'got a ticket': { level: 'info', message: 'ticket sold' },
  'paid for a lost seat': { level: 'error', message: 'payment taken, seat no longer held' },
  'gave up': { level: 'warn', message: 'visitor left' },
  'told it is sold out': { level: 'info', message: 'sold out page sent' },
  'server stopped': { level: 'error', message: 'server stopped responding' },
};

export function reportOn(design: Design, evening: Evening): EveningReport {
  const outcome = simulate(design, evening);
  const targets = checkTargets(design, outcome);
  const stories = pickStories(outcome);
  return {
    targets,
    weakSpots: findWeakSpots(outcome, targets),
    samples: outcome.samples,
    answeredWithin: outcome.answeredWithin,
    stories,
    logs: logsToShow(outcome, stories),
    tables: [ticketsTable(outcome), seatsTable(outcome)],
  };
}

/** An evening writes over 100,000 lines. These are the first few of each kind, and the stories'. */
function logsToShow({ log }: Outcome, stories: readonly Story[]): LogLine[] {
  const followed = new Set(stories.map(({ customer }) => customer));
  const shown = new Map<EventKind, number>();
  return log
    .filter(({ kind, customer }) => {
      if (customer !== null && followed.has(customer)) return true;
      const soFar = shown.get(kind) ?? 0;
      shown.set(kind, soFar + 1);
      return soFar < linesOfEachKind;
    })
    .map(toLine);
}

function toLine({ at, kind, customer, seat, took }: LogEvent): LogLine {
  return {
    at: clockTime(at),
    ...lineFor[kind],
    fields: {
      ...(customer !== null && { customer }),
      ...(seat !== undefined && { seat: seatCode(seat) }),
      ...(took !== undefined && { ms: Math.round(took * 1000) }),
    },
  };
}

function ticketsTable(outcome: Outcome): Table {
  const { seats } = outcome;
  const twice = seatsSoldTwice(outcome);
  const sold = Array.from({ length: seats.count }, (_, seat) => seat).filter(
    (seat) => seats.ticketsFor(seat).length > 0,
  );
  return {
    name: 'tickets',
    about: twice.length
      ? 'Seats with more than one ticket come first.'
      : 'One row for each ticket sold. These are the best seats.',
    columns: ['seat', 'customer', 'sold_at'],
    rows: [...new Set([...twice, ...sold])]
      .flatMap((seat) =>
        seats
          .ticketsFor(seat)
          .map(({ customer, soldAt }) => [seatCode(seat), customer, clockTime(soldAt)]),
      )
      .slice(0, rowsShown),
  };
}

function seatsTable({ seats }: Outcome): Table {
  const all = Array.from({ length: seats.count }, (_, seat) => seat);
  const isHeld = (seat: number) => !seats.isFree(seat) && seats.ticketsFor(seat).length === 0;
  const held = all.filter(isHeld);
  return {
    name: 'seats',
    about: held.length
      ? 'How the evening ended. Seats that are held and not paid for come first.'
      : 'How the evening ended.',
    columns: ['seat', 'status', 'customer', 'held_since'],
    rows: [...new Set([...held, ...all])].slice(0, rowsShown).map((seat) => {
      const holder = seats.holderOf(seat);
      const status = seats.isFree(seat) ? 'free' : isHeld(seat) ? 'held' : 'sold';
      const heldSince = holder === null ? null : clockTime(seats.heldSince(seat));
      return [seatCode(seat), status, holder, heldSince];
    }),
  };
}
