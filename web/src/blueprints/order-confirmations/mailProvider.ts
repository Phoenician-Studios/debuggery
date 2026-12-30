import type { Simulation } from '../../simulation/simulation.ts';
import type { Afternoon } from './afternoon.ts';
import type { Log } from './log.ts';
import type { Order } from './order.ts';
import { timings } from './timings.ts';

/** Another company's service. Once it has accepted an email, nothing here can stop it. */
export class MailProvider {
  readonly #simulation: Simulation;
  readonly #random: () => number;
  readonly #afternoon: Afternoon;
  readonly #log: Log;
  /** Orders whose key it has seen. */
  readonly #keys = new Set<number>();

  constructor(simulation: Simulation, random: () => number, afternoon: Afternoon, log: Log) {
    this.#simulation = simulation;
    this.#random = random;
    this.#afternoon = afternoon;
    this.#log = log;
  }

  /** How long a call takes that starts now. */
  get seconds(): number {
    const { from, until, seconds } = this.#afternoon.slowMail;
    const { now } = this.#simulation;
    return now >= from && now < until ? seconds : timings.sendEmail;
  }

  /** With a key, a second email for the same order isn't sent. */
  send(order: Order, hasKey: boolean, onAnswer: (isSent: boolean) => void): void {
    const isError = this.#random() < this.#afternoon.mailErrors;
    const isRepeat = hasKey && this.#keys.has(order.id);
    if (hasKey && !isError) this.#keys.add(order.id);
    this.#simulation.after(this.seconds, () => {
      if (!isError) this.#deliver(order, isRepeat);
      onAnswer(!isError);
    });
  }

  #deliver(order: Order, isRepeat: boolean): void {
    const at = this.#simulation.now;
    if (isRepeat) return this.#log.write({ at, kind: 'repeat refused', order: order.id });
    order.emails++;
    order.firstEmailAt ??= at;
    const kind = order.emails > 1 ? 'email sent again' : 'email sent';
    this.#log.write({ at, kind, order: order.id, took: at - order.at });
    if (!order.isSaved) this.#log.write({ at, kind: 'email without order', order: order.id });
  }
}
