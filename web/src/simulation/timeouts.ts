import type { Simulation } from './simulation.ts';

/** One wait that ends when it's answered, or when its time is up. */
export class Timeout {
  readonly at: number;
  #onTimeout: (() => void) | null;

  constructor(at: number, onTimeout: () => void) {
    this.at = at;
    this.#onTimeout = onTimeout;
  }

  get isOver(): boolean {
    return this.#onTimeout === null;
  }

  /** Ends the wait before its time is up. Letting go of the rest right away saves a lot of memory. */
  cancel(): void {
    this.#onTimeout = null;
  }

  /** Does nothing when the wait is over already. */
  runOut(): void {
    const onTimeout = this.#onTimeout;
    this.#onTimeout = null;
    onTimeout?.();
  }
}

/**
 * Waits that all take equally long, so the first to start is the first to end. Most are over long
 * before that, and only the oldest one still open needs a place in the plan.
 */
export class Timeouts {
  #line: Timeout[] = [];
  /** How far into the line we are. Cheaper than shifting a long array. */
  #first = 0;
  #isPlanned = false;
  readonly #simulation: Simulation;
  readonly #seconds: number;

  constructor(simulation: Simulation, seconds: number) {
    this.#simulation = simulation;
    this.#seconds = seconds;
  }

  start(onTimeout: () => void): Timeout {
    const timeout = new Timeout(this.#simulation.now + this.#seconds, onTimeout);
    this.#line.push(timeout);
    if (!this.#isPlanned) this.#planNext();
    return timeout;
  }

  #planNext(): void {
    let next = this.#line[this.#first];
    while (next?.isOver) next = this.#line[++this.#first];
    if (this.#first > 1000 && this.#first * 2 > this.#line.length) {
      this.#line = this.#line.slice(this.#first);
      this.#first = 0;
    }
    this.#isPlanned = next !== undefined;
    if (next) this.#simulation.at(next.at, () => this.#end(next));
  }

  #end(timeout: Timeout): void {
    this.#first++;
    timeout.runOut();
    this.#planNext();
  }
}
