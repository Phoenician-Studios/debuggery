import type { Simulation } from '../../simulation/simulation.ts';
import { Station } from '../../simulation/station.ts';
import type { MissRule } from './design.ts';
import { databaseQueries, timings } from './timings.ts';

/** The table with every link. It works on a few queries at a time. */
export class LinkDatabase {
  reads = 0;
  /** Reads of a link that was already being read. */
  repeatedReads = 0;
  readonly station: Station;
  /** Everyone who wants a link that's being read. */
  readonly #waiting = new Map<number, (() => void)[]>();
  readonly #beingRead = new Map<number, number>();
  /** How often each link was read. */
  readonly readsOf = new Map<number, number>();
  readonly #onMiss: MissRule;

  constructor(simulation: Simulation, onMiss: MissRule) {
    this.station = new Station(simulation, databaseQueries);
    this.#onMiss = onMiss;
  }

  /** `onRead` runs once for each read, before anyone who waited for it gets their answer. */
  read(link: number, onRead: () => void, onAnswer: () => void): void {
    const waiting = this.#waiting.get(link);
    if (waiting) {
      waiting.push(onAnswer);
      return;
    }
    const others: (() => void)[] = [];
    if (this.#onMiss === 'one-asks') this.#waiting.set(link, others);

    const already = this.#beingRead.get(link) ?? 0;
    this.#beingRead.set(link, already + 1);
    this.reads++;
    if (already > 0) this.repeatedReads++;
    this.readsOf.set(link, (this.readsOf.get(link) ?? 0) + 1);

    this.station.visit(timings.readLink, () => {
      const left = (this.#beingRead.get(link) ?? 1) - 1;
      if (left === 0) this.#beingRead.delete(link);
      else this.#beingRead.set(link, left);
      this.#waiting.delete(link);
      onRead();
      onAnswer();
      for (const answer of others) answer();
    });
  }

  save(onSaved: () => void): void {
    this.station.visit(timings.saveLink, onSaved);
  }
}
