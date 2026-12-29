import { percentile } from '../../simulation/percentile.ts';
import { Simulation } from '../../simulation/simulation.ts';
import { BoxOffice } from './boxOffice.ts';
import { databaseQueries, type Design } from './design.ts';
import { customersOf, seatCount, type Customer, type Evening } from './evening.ts';
import type { LogEvent, Note } from './log.ts';
import { Seats } from './seats.ts';
import { requestsPerServer } from './timings.ts';
import { WaitingRoom } from './waitingRoom.ts';
import { WebServers } from './webServers.ts';

export const eveningMinutes = 60;
export const secondsPerSample = 10;
/** Looking for a seat this many times without getting one is enough for anyone. */
const mostDisappointments = 8;

/** "95 of 100 requests" is the usual way to say how slow a site is without its few worst cases. */
const mostRequests = 0.95;

/** Ten seconds of the evening. */
export interface Sample {
  /** Seconds after the doors open, at the end of the ten. */
  at: number;
  requests: number;
  /** Requests a server finished, even when nobody was waiting for the answer any more. */
  requestsWorkedOn: number;
  poorRequests: number;
  /** 95 of 100 requests took this many seconds or less. A failed one counts as `patience`. */
  answeredWithin: number;
  arrivals: number;
  mapsSent: number;
  mapsFromCopy: number;
  inWaitingRoom: number;
  serversUp: number;
  /** From 0, idle, to 1, busy the whole time. */
  serversBusy: number;
  waitingForServers: number;
  databaseBusy: number;
  waitingForDatabase: number;
  /** Requests in line to claim a seat, when claims go one at a time. */
  waitingToClaim: number;
  seatsHeld: number;
  /** So far. */
  seatsSold: number;
}

export interface Outcome {
  samples: Sample[];
  log: LogEvent[];
  seats: Seats;
  requests: number;
  poorRequests: number;
  answeredWithin: number;
  paidForLostSeat: number;
}

/** A seat someone picked from the map they were sent. */
interface Pick {
  seat: number;
  /** The map was old, and still showed it. */
  wasGone: boolean;
}

/** Plays one evening against a design. The same two always give the same result. */
export function simulate(design: Design, evening: Evening): Outcome {
  const simulation = new Simulation();
  const log: LogEvent[] = [];
  const note: Note = (kind, customer, more) => {
    // Always the same shape, because an evening makes hundreds of thousands and a spread is slow.
    log.push({
      at: simulation.now,
      kind,
      customer: customer?.index ?? null,
      seat: more?.seat,
      took: more?.took,
      wasGone: more?.wasGone,
    });
  };
  const seats = new Seats(seatCount);
  const servers = new WebServers(simulation, design.servers, note);
  const boxOffice = new BoxOffice(simulation, design, seats, note);
  let paidForLostSeat = 0;
  let arrivals = 0;

  function openMap(customer: Customer, picksAfter: number, disappointments = 0): void {
    servers.ask(customer, boxOffice.readMap, (free, took) => {
      note('saw the map', customer, { took });
      if (seats.isSoldOut) return note('told it is sold out', customer);
      if (free.length === 0) {
        note('no seats free', customer);
        if (!customer.isPatient || disappointments >= mostDisappointments) {
          return note('gave up', customer);
        }
        const looksAgainAfter = 45 + customer.random() * 45;
        return simulation.after(looksAgainAfter, () => openMap(customer, 5, disappointments + 1));
      }
      // Everyone wants a good seat, so they pick near the front of the list.
      const seat = free[Math.floor(customer.random() ** 2 * free.length)] ?? 0;
      const wasGone = !seats.isFree(seat);
      simulation.after(picksAfter, () => claim(customer, { seat, wasGone }, disappointments));
    });
  }

  function claim(customer: Customer, { seat, wasGone }: Pick, disappointments: number): void {
    servers.ask(customer, boxOffice.claim(seat, customer), (isTheirs, took) => {
      if (!isTheirs) {
        note('seat was taken', customer, { seat, took, wasGone });
        if (disappointments >= mostDisappointments) return note('gave up', customer);
        return openMap(customer, 5 + customer.random() * 10, disappointments + 1);
      }
      note('got the seat', customer, { seat, took });
      simulation.after(customer.paysAfter, () => {
        if (customer.walksAway) note('walked away', customer, { seat });
        else pay(customer, seat);
      });
    });
  }

  function pay(customer: Customer, seat: number): void {
    servers.ask(customer, boxOffice.pay(seat, customer), (hasTicket, took) => {
      if (!hasTicket) paidForLostSeat++;
      note(hasTicket ? 'got a ticket' : 'paid for a lost seat', customer, { seat, took });
    });
  }

  const waitingRoom =
    design.letInPerMinute === null
      ? null
      : new WaitingRoom(simulation, design.letInPerMinute, (customer) => {
          if (seats.isSoldOut) return note('told it is sold out', customer);
          note('let in', customer);
          openMap(customer, customer.picksAfter);
        });

  for (const customer of customersOf(evening)) {
    simulation.after(customer.arrivesAt, () => {
      arrivals++;
      note('arrived', customer);
      if (waitingRoom) waitingRoom.join(customer);
      else openMap(customer, customer.picksAfter);
    });
  }
  if (evening.serverStopsAtMinute !== null) {
    simulation.after(evening.serverStopsAtMinute * 60, () => {
      servers.stopOne();
      note('server stopped', null);
    });
  }

  const samples: Sample[] = [];
  let before = {
    requests: 0,
    workedOn: 0,
    poorRequests: 0,
    arrivals: 0,
    mapsSent: 0,
    mapsFromCopy: 0,
    serverSeconds: 0,
    databaseSeconds: 0,
  };
  const shareOf = (busySeconds: number, places: number) =>
    places === 0 ? 0 : Math.min(1, busySeconds / (places * secondsPerSample));
  for (let at = secondsPerSample; at <= eveningMinutes * 60; at += secondsPerSample) {
    simulation.runUntil(at);
    const { requests, workedOn, poorRequests, answerTimes, load } = servers;
    const { database, saleLock, mapsSent, mapsFromCopy } = boxOffice;
    samples.push({
      at,
      requests: requests - before.requests,
      requestsWorkedOn: workedOn - before.workedOn,
      poorRequests: poorRequests - before.poorRequests,
      answeredWithin: percentile(answerTimes.slice(before.requests), mostRequests),
      arrivals: arrivals - before.arrivals,
      mapsSent: mapsSent - before.mapsSent,
      mapsFromCopy: mapsFromCopy - before.mapsFromCopy,
      inWaitingRoom: waitingRoom?.waiting ?? 0,
      serversUp: load.up,
      serversBusy: shareOf(load.busySeconds - before.serverSeconds, load.up * requestsPerServer),
      waitingForServers: load.waiting,
      databaseBusy: shareOf(
        database.busySeconds - before.databaseSeconds,
        databaseQueries[design.database],
      ),
      waitingForDatabase: database.waiting,
      waitingToClaim: saleLock.waiting,
      seatsHeld: seats.held,
      seatsSold: seats.sold,
    });
    before = {
      requests,
      workedOn,
      poorRequests,
      arrivals,
      mapsSent,
      mapsFromCopy,
      serverSeconds: load.busySeconds,
      databaseSeconds: database.busySeconds,
    };
  }

  const { requests, poorRequests, answerTimes } = servers;
  const answeredWithin = percentile(answerTimes, mostRequests);
  return { samples, log, seats, requests, poorRequests, answeredWithin, paidForLostSeat };
}
