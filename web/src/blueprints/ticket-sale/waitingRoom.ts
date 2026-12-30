import type { Simulation } from '../../simulation/simulation.ts';
import type { Customer } from './evening.ts';

/** Keeps everyone in the order they came, and lets them in at a steady pace. */
export class WaitingRoom {
  #line: Customer[] = [];
  #letIn = 0;
  readonly #simulation: Simulation;
  readonly #perMinute: number;
  readonly #onLetIn: (customer: Customer) => void;

  constructor(simulation: Simulation, perMinute: number, onLetIn: (customer: Customer) => void) {
    this.#simulation = simulation;
    this.#perMinute = perMinute;
    this.#onLetIn = onLetIn;
    this.#letNextIn();
  }

  get waiting(): number {
    return this.#line.length - this.#letIn;
  }

  join(customer: Customer): void {
    this.#line.push(customer);
  }

  #letNextIn(): void {
    const next = this.#line[this.#letIn];
    if (next) {
      this.#letIn++;
      this.#onLetIn(next);
    }
    this.#simulation.after(60 / this.#perMinute, () => this.#letNextIn());
  }
}
