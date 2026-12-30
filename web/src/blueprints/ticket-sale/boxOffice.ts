import type { Simulation } from '../../simulation/simulation.ts';
import { Station } from '../../simulation/station.ts';
import { databaseQueries, type Design } from './design.ts';
import type { Customer } from './evening.ts';
import type { Note } from './log.ts';
import type { Seats } from './seats.ts';
import { timings } from './timings.ts';
import type { Work } from './webServers.ts';

/** The three things the servers do with the database: show the map, claim a seat, take a payment. */
export class BoxOffice {
  readonly database: Station;
  /** Where claims wait when they go one at a time. */
  readonly saleLock: Station;
  mapsSent = 0;
  /** Maps that came from a server's copy, without asking the database. */
  mapsFromCopy = 0;
  readonly #simulation: Simulation;
  readonly #design: Design;
  readonly #seats: Seats;
  readonly #note: Note;

  constructor(simulation: Simulation, design: Design, seats: Seats, note: Note) {
    this.database = new Station(simulation, databaseQueries[design.database]);
    this.saleLock = new Station(simulation, 1);
    this.#simulation = simulation;
    this.#design = design;
    this.#seats = seats;
    this.#note = note;
  }

  /** Answers with the free seats, best first. They may be out of date. */
  readMap: Work<readonly number[]> = ({ map }, reply) => {
    const { mapAgeSeconds } = this.#design;
    this.mapsSent++;
    const isRecent = this.#simulation.now - map.readAt <= mapAgeSeconds;
    // While one request reads a new copy, the others make do with the old one.
    if (mapAgeSeconds > 0 && map.free && (isRecent || map.isBeingRead)) {
      this.mapsFromCopy++;
      return reply(map.free);
    }
    map.isBeingRead = true;
    this.database.visit(timings.readMap, () => {
      map.free = this.#seats.free();
      map.readAt = this.#simulation.now;
      map.isBeingRead = false;
      reply(map.free);
    });
  };

  /** Answers whether the customer has the seat now. */
  claim(seat: number, customer: Customer): Work<boolean> {
    const saveIfFree = (reply: (isTheirs: boolean) => void) =>
      this.database.visit(timings.saveSeat, () => {
        const canHave = this.#canHave(seat, customer);
        if (canHave) this.#hold(seat, customer);
        reply(canHave);
      });

    return (_server, reply) => {
      switch (this.#design.claim) {
        case 'save-if-free':
          return saveIfFree(reply);
        case 'one-at-a-time':
          return this.saleLock.visit(timings.saleLock, () => saveIfFree(reply));
        case 'check-then-save':
          return this.database.visit(timings.readSeat, () => {
            if (!this.#canHave(seat, customer)) return reply(false);
            // Someone else can read the same free seat before this one is saved.
            this.#simulation.after(timings.betweenSteps, () =>
              this.database.visit(timings.saveSeat, () => {
                this.#hold(seat, customer);
                reply(true);
              }),
            );
          });
      }
    };
  }

  /** Answers whether the money bought a ticket. */
  pay(seat: number, customer: Customer): Work<boolean> {
    return (_server, reply) =>
      this.database.visit(timings.saveSeat, () => {
        // Code that checks and then saves believes the page, and never looks at who has the seat now.
        const believesThePage = this.#design.claim === 'check-then-save';
        const canHave = believesThePage || this.#canHave(seat, customer);
        if (canHave) this.#seats.sell(seat, customer.index, this.#simulation.now);
        reply(canHave);
      });
  }

  #canHave(seat: number, customer: Customer): boolean {
    return this.#seats.isFree(seat) || this.#seats.holderOf(seat) === customer.index;
  }

  #hold(seat: number, customer: Customer): void {
    const { holdMinutes } = this.#design;
    const heldSince = this.#simulation.now;
    this.#seats.hold(seat, customer.index, heldSince);
    if (holdMinutes === null) return;
    this.#simulation.after(holdMinutes * 60, () => {
      const isFreed = this.#seats.release(seat, customer.index, heldSince);
      if (isFreed) this.#note('hold ran out', customer, { seat });
    });
  }
}
