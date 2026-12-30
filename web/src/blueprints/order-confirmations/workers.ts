import type { Simulation } from '../../simulation/simulation.ts';
import type { Design } from './design.ts';
import type { Job, JobQueue } from './jobQueue.ts';
import type { Log } from './log.ts';
import { timings, triesBeforeSetAside } from './timings.ts';

/** Does one job, and says whether it worked. */
export type Work = (job: Job, onDone: (isDone: boolean) => void) => void;

interface Worker {
  job: Job | null;
  isUp: boolean;
  /** Goes up in a crash, so that answers to work from before it are ignored. */
  life: number;
}

/** Processes that take one job at a time from the queue. */
export class Workers {
  /** Jobs handed out so far, and how many of those failed. */
  started = 0;
  failed = 0;
  busySeconds = 0;
  readonly #workers: Worker[];
  readonly #simulation: Simulation;
  readonly #queue: JobQueue;
  readonly #design: Design;
  readonly #log: Log;
  readonly #work: Work;

  constructor(simulation: Simulation, queue: JobQueue, design: Design, log: Log, work: Work) {
    this.#simulation = simulation;
    this.#queue = queue;
    this.#design = design;
    this.#log = log;
    this.#work = work;
    this.#workers = Array.from({ length: design.workers }, () => ({
      job: null,
      isUp: true,
      life: 0,
    }));
  }

  get busy(): number {
    return this.#workers.filter(({ job }) => job).length;
  }

  /** Hands out waiting jobs to workers with nothing to do. Call it whenever a job arrives. */
  wake(): void {
    for (const worker of this.#workers) {
      if (!worker.isUp || worker.job) continue;
      const job = this.#queue.take();
      if (!job) return;
      this.#start(worker, job);
    }
  }

  /** Half of them stop in the middle of what they're doing, and start again a little later. */
  crashHalf(): void {
    const crashed = this.#workers.slice(0, Math.ceil(this.#workers.length / 2));
    for (const worker of crashed) {
      const { job } = worker;
      worker.life++;
      worker.isUp = false;
      worker.job = null;
      if (job && this.#design.acknowledge === 'before') {
        forget(job);
        this.#write('job lost in crash', job);
      }
    }
    this.#simulation.after(timings.crashedFor, () => {
      for (const worker of crashed) worker.isUp = true;
      this.wake();
    });
  }

  #start(worker: Worker, job: Job): void {
    const { life } = worker;
    const startedAt = this.#simulation.now;
    job.deliveries++;
    job.isWaiting = false;
    const delivery = job.deliveries;
    if (this.#design.onFailure === 'set-aside' && delivery > triesBeforeSetAside) {
      this.#setAside(job);
      return this.wake();
    }
    worker.job = job;
    this.started++;
    if (this.#design.acknowledge === 'after') this.#handOutAgainLater(job, delivery);
    this.#work(job, (isDone) => {
      if (worker.life !== life) return;
      worker.job = null;
      this.busySeconds += this.#simulation.now - startedAt;
      if (isDone) {
        // A worker that crashed after sending never got to write this down.
        if (job.kind === 'confirm') job.order.isRecorded = true;
        forget(job);
      } else {
        this.failed++;
        // Another worker has it by now, and answers for it.
        if (job.deliveries === delivery && !job.isGone) this.#fail(job);
      }
      this.wake();
    });
  }

  #handOutAgainLater(job: Job, delivery: number): void {
    this.#simulation.after(timings.handOutAgain, () => {
      if (job.isGone || job.deliveries !== delivery || job.isWaiting) return;
      this.#write('job handed out again', job);
      this.#putBack(job);
    });
  }

  #fail(job: Job): void {
    const { acknowledge, onFailure } = this.#design;
    if (acknowledge === 'before' || onFailure === 'drop') {
      forget(job);
      this.#write('job dropped', job);
    } else if (onFailure === 'at-once') {
      job.isWaiting = true;
      this.#queue.putInFront(job);
    } else if (job.deliveries >= triesBeforeSetAside) {
      this.#setAside(job);
    } else {
      job.isWaiting = true;
      this.#simulation.after(2 ** (job.deliveries - 1), () => this.#putBack(job));
    }
  }

  #putBack(job: Job): void {
    job.isWaiting = true;
    this.#queue.put(job);
    this.wake();
  }

  #setAside(job: Job): void {
    forget(job);
    job.order.isSetAside = true;
    this.#write('job set aside', job);
  }

  #write(kind: Parameters<Log['write']>[0]['kind'], { order, deliveries }: Job): void {
    this.#log.write({
      at: this.#simulation.now,
      kind,
      order: order.id,
      delivery: deliveries,
    });
  }
}

function forget(job: Job): void {
  if (job.isGone) return;
  job.isGone = true;
  job.order.pending--;
}
