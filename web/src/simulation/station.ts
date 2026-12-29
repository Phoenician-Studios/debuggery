import type { Simulation } from './simulation.ts';

/** Something that serves a few at a time while the rest wait in line, such as a database. */
export class Station {
  #busy = 0;
  #busySeconds = 0;
  #countedUntil = 0;
  #line: (() => void)[] = [];
  /** How far into the line we are. Cheaper than shifting a long array. */
  #first = 0;
  readonly #simulation: Simulation;
  readonly #places: number;

  constructor(simulation: Simulation, places: number) {
    this.#simulation = simulation;
    this.#places = places;
  }

  get busy(): number {
    return this.#busy;
  }

  /** The time spent serving so far, added up over every place. */
  get busySeconds(): number {
    return this.#busySeconds + this.#busy * (this.#simulation.now - this.#countedUntil);
  }

  get waiting(): number {
    return this.#line.length - this.#first;
  }

  /** Takes a place for as long as the visitor likes. They must call `leave` when they're done. */
  enter(onTurn: () => void): void {
    if (this.#busy < this.#places) {
      this.#changeBusy(1);
      onTurn();
    } else {
      this.#line.push(onTurn);
    }
  }

  leave(): void {
    const next = this.#line[this.#first];
    if (!next) {
      this.#changeBusy(-1);
      return;
    }
    this.#first++;
    if (this.#first > 1000 && this.#first * 2 > this.#line.length) {
      this.#line = this.#line.slice(this.#first);
      this.#first = 0;
    }
    next();
  }

  #changeBusy(by: 1 | -1): void {
    this.#busySeconds = this.busySeconds;
    this.#countedUntil = this.#simulation.now;
    this.#busy += by;
  }

  /** Takes a place for a known time. */
  visit(seconds: number, onDone: () => void): void {
    this.enter(() =>
      this.#simulation.after(seconds, () => {
        this.leave();
        onDone();
      }),
    );
  }
}
