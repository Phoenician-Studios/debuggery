import type { Order } from './order.ts';

export interface Job {
  kind: 'confirm' | 'stock';
  order: Order;
  sentAt: number;
  /** How many times a worker has gotten it. */
  deliveries: number;
  /** Finished, dropped or set aside. The queue has forgotten it. */
  isGone: boolean;
  /** In the queue, or on its way back there. */
  isWaiting: boolean;
}

export const newJob = (kind: Job['kind'], order: Order, sentAt: number): Job => ({
  kind,
  order,
  sentAt,
  deliveries: 0,
  isGone: false,
  isWaiting: true,
});

/** Jobs that wait for a worker, oldest first. */
export class JobQueue {
  #jobs: Job[] = [];
  /** How far into the list we are. Cheaper than shifting a long array. */
  #first = 0;
  /** Jobs that go before all others. The last one here is the first to go. */
  readonly #inFront: Job[] = [];

  get size(): number {
    return this.#inFront.length + this.#jobs.length - this.#first;
  }

  /** When the job that has been here longest was sent. */
  get oldestSentAt(): number | undefined {
    return (this.#inFront.at(-1) ?? this.#jobs[this.#first])?.sentAt;
  }

  put(job: Job): void {
    this.#jobs.push(job);
  }

  putInFront(job: Job): void {
    this.#inFront.push(job);
  }

  /** The next job that still needs doing. */
  take(): Job | undefined {
    for (;;) {
      const job = this.#inFront.pop() ?? this.#next();
      if (!job || !job.isGone) return job;
    }
  }

  #next(): Job | undefined {
    const job = this.#jobs[this.#first];
    if (!job) return undefined;
    this.#first++;
    if (this.#first > 1000 && this.#first * 2 > this.#jobs.length) {
      this.#jobs = this.#jobs.slice(this.#first);
      this.#first = 0;
    }
    return job;
  }
}
