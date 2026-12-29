import type { Simulation } from '../../simulation/simulation.ts';
import { Station } from '../../simulation/station.ts';
import { Timeouts } from '../../simulation/timeouts.ts';
import type { Customer } from './evening.ts';
import type { Note } from './log.ts';
import { requestsPerServer, timings } from './timings.ts';

/** A server turns people away when this many are already waiting for it. */
const longestLine = 400;
const triesEach = 3;

/** One copy of the seat map, kept by a server so it doesn't have to ask the database. */
interface MapCopy {
  free: readonly number[] | null;
  readAt: number;
  isBeingRead: boolean;
}

export interface Server {
  isUp: boolean;
  readonly workers: Station;
  readonly map: MapCopy;
}

/** A request's work on a server. It has to call `reply` once. */
export type Work<T> = (server: Server, reply: (answer: T) => void) => void;

/** The web servers, and the load balancer in front of them. */
export class WebServers {
  requests = 0;
  /** Requests a server finished, even when nobody was waiting for the answer any more. */
  workedOn = 0;
  /** Requests that failed, or were too slow to feel right. */
  poorRequests = 0;
  /** How long each request took, in seconds. One that failed counts as the longest anyone waits. */
  readonly answerTimes: number[] = [];
  readonly #simulation: Simulation;
  readonly #note: Note;
  readonly #servers: Server[];
  readonly #patience: Timeouts;

  constructor(simulation: Simulation, count: number, note: Note) {
    this.#simulation = simulation;
    this.#note = note;
    this.#patience = new Timeouts(simulation, timings.patience);
    this.#servers = Array.from({ length: count }, () => ({
      isUp: true,
      workers: new Station(simulation, requestsPerServer),
      map: { free: null, readAt: -Infinity, isBeingRead: false },
    }));
  }

  /** How the servers are doing together. Busy seconds never go down, even when a server stops. */
  get load(): { up: number; busySeconds: number; waiting: number } {
    const up = this.#servers.filter(({ isUp }) => isUp);
    return {
      up: up.length,
      busySeconds: this.#servers.reduce((sum, { workers }) => sum + workers.busySeconds, 0),
      waiting: up.reduce((sum, { workers }) => sum + workers.waiting, 0),
    };
  }

  stopOne(): void {
    const server = this.#servers.find(({ isUp }) => isUp);
    if (server) server.isUp = false;
  }

  /** Sends a request, and again when it fails. After a few tries the customer gives up. */
  ask<T>(
    customer: Customer,
    work: Work<T>,
    onAnswer: (answer: T, took: number) => void,
    triesLeft = triesEach,
  ): void {
    this.#send(work, onAnswer, (took) => {
      this.#note('request failed', customer, { took });
      if (triesLeft === 1) return this.#note('gave up', customer);
      this.#simulation.after(1 + customer.random() * 3, () =>
        this.ask(customer, work, onAnswer, triesLeft - 1),
      );
    });
  }

  #send<T>(
    work: Work<T>,
    onAnswer: (answer: T, took: number) => void,
    onFailure: (took: number) => void,
  ): void {
    const simulation = this.#simulation;
    const sentAt = simulation.now;

    const finish = (isAnswered: boolean, then: (took: number) => void) => {
      const took = simulation.now - sentAt;
      this.requests++;
      this.answerTimes.push(isAnswered ? took : timings.patience);
      if (!isAnswered || took > timings.quickAnswer) this.poorRequests++;
      then(took);
    };

    const server = this.#leastBusy();
    if (!server || server.workers.waiting >= longestLine) {
      simulation.after(0.05, () => finish(false, onFailure));
      return;
    }
    const patience = this.#patience.start(() => finish(false, onFailure));
    // The server doesn't know when someone has left, so it does the work either way.
    server.workers.enter(() =>
      simulation.after(timings.serverWork, () =>
        work(server, (answer) => {
          server.workers.leave();
          this.workedOn++;
          if (patience.isOver) return;
          patience.cancel();
          if (server.isUp) finish(true, (took) => onAnswer(answer, took));
          else finish(false, onFailure);
        }),
      ),
    );
  }

  #leastBusy(): Server | undefined {
    let best: Server | undefined;
    let lightest = Infinity;
    for (const server of this.#servers) {
      const load = server.workers.busy + server.workers.waiting;
      if (server.isUp && load < lightest) {
        best = server;
        lightest = load;
      }
    }
    return best;
  }
}
