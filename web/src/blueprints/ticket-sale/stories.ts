import type { EventKind, LogEvent } from './log.ts';
import type { Outcome } from './simulate.ts';
import { seatsSoldTwice } from './targets.ts';
import { clockTime, seatName } from './words.ts';

/** One customer's evening, from arriving to leaving. */
export interface Story {
  customer: number;
  headline: string;
  moments: { at: string; text: string }[];
}

type Evenings = ReadonlyMap<number, readonly LogEvent[]>;

const sentences: Record<EventKind, (event: LogEvent) => string> = {
  arrived: () => 'Opened the page.',
  'let in': () => 'Was let in from the waiting room.',
  'saw the map': ({ took }) => `Saw the seat map${after(took)}.`,
  'got the seat': ({ seat, took }) => `Got ${name(seat)}${after(took)}.`,
  'seat was taken': ({ seat, wasGone }) =>
    wasGone
      ? `Picked ${name(seat)}, which was gone already when the map was sent.`
      : `Picked ${name(seat)}, but someone else had it by then.`,
  'no seats free': () => 'Found no free seats.',
  'request failed': ({ took = 0 }) =>
    took < 1 ? 'Was turned away, the server was full.' : `Got no response in ${secondsText(took)}.`,
  'walked away': () => 'Closed the page without paying.',
  'hold ran out': ({ seat }) => `Lost ${name(seat)}, because the time to pay was up.`,
  'got a ticket': ({ seat }) => `Paid, and got a ticket for ${name(seat)}.`,
  'paid for a lost seat': ({ seat }) => `Paid for ${name(seat)}, which someone else has now.`,
  'gave up': () => 'Gave up and left.',
  'told it is sold out': () => 'Was told the show is sold out.',
  'server stopped': () => 'A server stopped.',
};

/** A few customers worth following, the ones the design let down first. */
export function pickStories(outcome: Outcome): Story[] {
  const evenings = byCustomer(outcome.log);
  const stories = new Map<number, Story>();
  const add = (customer: number | undefined, headline: string) => {
    if (customer === undefined || stories.has(customer)) return;
    const moments = (evenings.get(customer) ?? []).map((event) => ({
      at: clockTime(event.at),
      text: sentences[event.kind](event),
    }));
    stories.set(customer, { customer, headline, moments });
  };

  const [seat] = seatsSoldTwice(outcome);
  if (seat !== undefined) {
    const [first, second] = outcome.seats.ticketsFor(seat);
    add(first?.customer, `Bought ${seatName(seat)}`);
    add(second?.customer, `Bought the same seat, ${seatName(seat)}`);
  }
  add(firstWith(outcome.log, 'paid for a lost seat'), 'Paid, and has no seat');
  add(leftAfterFailures(evenings), 'Gave up after three tries without a response');
  add(firstWith(outcome.log, 'walked away'), 'Got a seat and never paid');
  add(mostRefused(evenings), 'Kept losing the seat to someone faster');
  add(longestOutside(evenings), 'Waited longest to be let in');
  add(firstWith(outcome.log, 'got a ticket'), 'Got the first ticket');
  return [...stories.values()];
}

function byCustomer(log: readonly LogEvent[]): Evenings {
  const evenings = new Map<number, LogEvent[]>();
  for (const event of log) {
    if (event.customer === null) continue;
    const evening = evenings.get(event.customer);
    if (evening) evening.push(event);
    else evenings.set(event.customer, [event]);
  }
  return evenings;
}

function firstWith(log: readonly LogEvent[], kind: EventKind): number | undefined {
  return log.find((event) => event.kind === kind)?.customer ?? undefined;
}

function leftAfterFailures(evenings: Evenings): number | undefined {
  for (const [customer, events] of evenings) {
    const isLeft = events.at(-1)?.kind === 'gave up';
    if (isLeft && events.at(-2)?.kind === 'request failed') return customer;
  }
  return undefined;
}

function mostRefused(evenings: Evenings): number | undefined {
  return highest(
    evenings,
    (events) => events.filter(({ kind }) => kind === 'seat was taken').length,
  );
}

function longestOutside(evenings: Evenings): number | undefined {
  return highest(evenings, ([arrived, next]) =>
    arrived && next?.kind === 'let in' ? next.at - arrived.at : 0,
  );
}

/** The customer with the highest score. Nobody, when every score is zero. */
function highest(
  evenings: Evenings,
  score: (events: readonly LogEvent[]) => number,
): number | undefined {
  let best: number | undefined;
  let bestScore = 0;
  for (const [customer, events] of evenings) {
    const thisScore = score(events);
    if (thisScore > bestScore) {
      best = customer;
      bestScore = thisScore;
    }
  }
  return best;
}

function name(seat: number | undefined): string {
  return seat === undefined ? 'a seat' : seatName(seat);
}

/** Only mentions a wait someone would notice. */
function after(took: number | undefined): string {
  return took !== undefined && took >= 1 ? ` after ${secondsText(took)}` : '';
}

function secondsText(seconds: number): string {
  const rounded = Math.max(1, Math.round(seconds));
  return rounded === 1 ? 'a second' : `${rounded} seconds`;
}
