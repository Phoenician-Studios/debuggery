import type { Clock } from '../src/clock.ts';
import type { Message, Queue } from '../src/queue.ts';

export interface Delivery {
  message: string;
  orderId: string;
  delivery: number;
  givenAt: string;
  confirmedAt: string | null;
}

interface Waiting {
  id: string;
  orderId: string;
  delivery: number;
}

const confirmTakesMs = 40;
const firstMessage = 71;

/** Stands in for the queue service, and keeps its own record of what it gave out. */
export class FakeQueue {
  readonly deliveries: Delivery[] = [];
  giveAgainAfterMs: number;
  private readonly clock: Clock;
  private readonly confirmed = new Set<string>();
  private waiting: Waiting[] = [];
  private wakeUp: () => void = () => {};
  private sent = 0;

  constructor(clock: Clock, giveAgainAfterMs: number) {
    this.clock = clock;
    this.giveAgainAfterMs = giveAgainAfterMs;
  }

  send(orderId: string): void {
    this.put({ id: `m-${firstMessage + this.sent}`, orderId, delivery: 1 });
    this.sent += 1;
  }

  /** The queue as one worker sees it. Once that worker is gone, nothing it does arrives. */
  connect(isAlive: () => boolean): Queue {
    return {
      receive: async (max) => {
        while (this.waiting.length === 0 || !isAlive()) {
          await new Promise<void>((resolve) => (this.wakeUp = resolve));
        }
        return this.waiting.splice(0, max).map((message) => this.giveOut(message));
      },
      confirm: async (id) => {
        await this.clock.sleep(confirmTakesMs);
        if (!isAlive()) return new Promise<never>(() => {});
        this.confirmed.add(id);
        const latest = this.deliveries.findLast(({ message }) => message === id);
        if (latest) latest.confirmedAt = this.clock.now().toISOString();
      },
    };
  }

  private put(message: Waiting): void {
    this.waiting.push(message);
    this.wakeUp();
  }

  private giveOut({ id, orderId, delivery }: Waiting): Message {
    this.deliveries.push({
      message: id,
      orderId,
      delivery,
      givenAt: this.clock.now().toISOString(),
      confirmedAt: null,
    });
    void this.clock.sleep(this.giveAgainAfterMs).then(() => {
      if (!this.confirmed.has(id)) this.put({ id, orderId, delivery: delivery + 1 });
    });
    return { id, orderId, delivery };
  }
}
