import { seededRandom } from '../../random.ts';
import { percentile } from '../../simulation/percentile.ts';
import { Simulation } from '../../simulation/simulation.ts';
import { Station } from '../../simulation/station.ts';
import { afternoonMinutes, type Afternoon } from './afternoon.ts';
import type { Design } from './design.ts';
import { JobQueue, newJob, type Job } from './jobQueue.ts';
import { Log } from './log.ts';
import { MailProvider } from './mailProvider.ts';
import { newOrder, type Order } from './order.ts';
import {
  outboxEverySeconds,
  requestsPerServer,
  servers,
  sweep,
  timings,
  triesBeforeSetAside,
} from './timings.ts';
import { Workers } from './workers.ts';

export const secondsPerSample = 10;
/** "95 of 100" is the usual way to say how slow something is without its few worst cases. */
const most = 0.95;
/** The servers turn people away when this many are waiting. */
const longestLine = 400;

/** Ten seconds of the afternoon. */
export interface Sample {
  /** Seconds since the start, at the end of the ten. */
  at: number;
  /** Checkouts. */
  requests: number;
  poorRequests: number;
  /** 95 of 100 checkouts took this many seconds or less. A failed one counts as `patience`. */
  answeredWithin: number;
  /** From 0, idle, to 1, busy the whole time. */
  serversBusy: number;
  waitingForServers: number;
  jobsWaiting: number;
  /** How long the job that's next has been on the queue. */
  oldestJob: number;
  workersBusy: number;
  jobsStarted: number;
  jobsFailed: number;
  /** How long a call to the mail provider takes. */
  mailSeconds: number;
  /** So far. */
  emails: number;
  /** Second copies, and emails for orders that don't exist, so far. */
  wrongEmails: number;
}

export interface Outcome {
  samples: Sample[];
  log: Log;
  orders: Order[];
  requests: number;
  poorRequests: number;
  answeredWithin: number;
  /** 95 of 100 confirmations took this many seconds or less, counting the ones still to come. */
  confirmedWithin: number;
  /** Of the plant everyone wants. */
  scarceSold: number;
  oversold: number;
  /** Orders that will never get a confirmation, and nobody knows. */
  lost: Order[];
  /** Emails that shouldn't have been sent. */
  wrongEmails: number;
}

/** Plays one afternoon against a design. The same two always give the same result. */
export function simulate(design: Design, afternoon: Afternoon): Outcome {
  const { beforeAnswer, handover, onRepeat } = design;
  const end = afternoonMinutes * 60;
  const simulation = new Simulation();
  const random = seededRandom(afternoon.seed);
  const log = new Log();
  // The mail provider has its own luck, so a design never changes who orders what.
  const mail = new MailProvider(simulation, seededRandom(afternoon.seed + 1), afternoon, log);
  const queue = new JobQueue();
  const workers = new Workers(simulation, queue, design, log, work);
  const station = new Station(simulation, servers * requestsPerServer);
  const orders: Order[] = [];
  const outbox: Job[] = [];
  const answerTimes: number[] = [];
  let poorRequests = 0;
  /** What the shop believes is left of the scarce plant. */
  let stock = afternoon.scarce.stock;
  let sold = 0;

  const isQueueDown = () => {
    const { queueDown } = afternoon;
    return (
      queueDown !== null && simulation.now >= queueDown.from && simulation.now < queueDown.until
    );
  };

  /** Makes the invoice and sends it. Inside the checkout or in a worker, it's the same work. */
  function confirm(order: Order, onDone: (isDone: boolean) => void): void {
    simulation.after(timings.makeInvoice, () => {
      if (order.isBroken) {
        order.invoiceFailures++;
        log.write({ at: simulation.now, kind: 'invoice failed', order: order.id });
        return onDone(false);
      }
      return mail.send(order, onRepeat === 'key', (isSent) => {
        if (!isSent) log.write({ at: simulation.now, kind: 'email failed', order: order.id });
        onDone(isSent);
      });
    });
  }

  function work({ kind, order }: Job, onDone: (isDone: boolean) => void): void {
    if (kind === 'stock') {
      simulation.after(timings.saveOrder, () => {
        stock--;
        onDone(true);
      });
    } else if (onRepeat === 'check' && order.isRecorded) {
      log.write({ at: simulation.now, kind: 'repeat skipped', order: order.id });
      simulation.after(timings.sendJob, () => onDone(true));
    } else {
      confirm(order, onDone);
    }
  }

  function jobsFor(order: Order): Job[] {
    const jobs = [newJob('confirm', order, simulation.now)];
    if (beforeAnswer === 'order-only' && order.isScarce) {
      jobs.unshift(newJob('stock', order, simulation.now));
    }
    order.pending += jobs.length;
    return jobs;
  }

  function putOnQueue(jobs: readonly Job[]): void {
    for (const job of jobs) {
      job.order.isHandedOver = true;
      queue.put(job);
    }
    workers.wake();
  }

  /** Sends an order's jobs over the network, which can fail. */
  function send(order: Order, onDone: (isSent: boolean) => void): void {
    if (isQueueDown()) {
      simulation.after(timings.sendJobFails, () => {
        log.write({ at: simulation.now, kind: 'job not sent', order: order.id });
        onDone(false);
      });
      return;
    }
    const jobs = jobsFor(order);
    simulation.after(timings.sendJob, () => {
      log.write({ at: simulation.now, kind: 'job sent', order: order.id });
      putOnQueue(jobs);
      onDone(true);
    });
  }

  /** Whether the order could be saved. It can't when the shop knows that the plant is sold out. */
  function save(order: Order, onDone: (isSaved: boolean) => void): void {
    simulation.after(timings.saveOrder, () => {
      const at = simulation.now;
      if (order.isScarce && stock <= 0) {
        order.isRefused = true;
        log.write({ at, kind: 'order refused', order: order.id });
        return onDone(false);
      }
      order.isSaved = true;
      log.write({ at, kind: 'order saved', order: order.id });
      if (order.isScarce) {
        sold++;
        if (beforeAnswer !== 'order-only') stock--;
        if (sold > afternoon.scarce.stock) log.write({ at, kind: 'oversold', order: order.id });
      }
      if (beforeAnswer !== 'everything' && handover === 'outbox') outbox.push(...jobsFor(order));
      return onDone(true);
    });
  }

  function checkOut(order: Order, answer: (isAnswered: boolean) => void): void {
    if (beforeAnswer === 'everything') {
      save(order, (isSaved) => {
        if (!isSaved) return answer(true);
        order.pending++;
        return confirm(order, (isDone) => {
          order.pending--;
          if (!isDone) log.write({ at: simulation.now, kind: 'email given up', order: order.id });
          answer(true);
        });
      });
    } else if (handover === 'send-first') {
      send(order, (isSent) => (isSent ? save(order, () => answer(true)) : answer(false)));
    } else {
      save(order, (isSaved) => {
        if (!isSaved || handover === 'outbox') return answer(true);
        return send(order, () => answer(true));
      });
    }
  }

  function arrive(order: Order): void {
    let isOver = false;
    /** Only the first ending counts. The server keeps working after someone has left. */
    const finish = (isAnswered: boolean) => {
      if (isOver) return;
      isOver = true;
      const took = simulation.now - order.at;
      answerTimes.push(isAnswered ? took : timings.patience);
      if (!isAnswered || took > timings.quickAnswer) poorRequests++;
      if (!isAnswered) {
        log.write({ at: simulation.now, kind: 'checkout failed', order: order.id, took });
      }
    };
    if (station.waiting >= longestLine) return finish(false);
    simulation.after(timings.patience, () => finish(false));
    return station.enter(() =>
      simulation.after(timings.serverWork, () =>
        checkOut(order, (isAnswered) => {
          station.leave();
          finish(isAnswered);
        }),
      ),
    );
  }

  function keepOrdering(): void {
    const order = newOrder(orders.length + 1, simulation.now, {
      isScarce: random() < afternoon.scarce.share,
      isBroken: random() < afternoon.brokenOrders,
    });
    orders.push(order);
    arrive(order);
    simulation.after(-Math.log(1 - random()) / afternoon.ordersPerSecond, keepOrdering);
  }

  function keepEmptyingOutbox(): void {
    if (!isQueueDown()) putOnQueue(outbox.splice(0));
    simulation.after(outboxEverySeconds, keepEmptyingOutbox);
  }

  function keepSweeping(): void {
    const before = simulation.now - sweep.olderThan;
    for (const order of orders) {
      if (order.at > before) break;
      if (!order.isSaved || order.isRecorded || order.isSetAside || isQueueDown()) continue;
      log.write({ at: simulation.now, kind: 'order found without email', order: order.id });
      const job = newJob('confirm', order, simulation.now);
      order.pending++;
      putOnQueue([job]);
    }
    simulation.after(sweep.everySeconds, keepSweeping);
  }

  function plan(at: number | undefined | null, happen: () => void): void {
    if (typeof at === 'number') simulation.after(at, happen);
  }

  keepOrdering();
  if (beforeAnswer !== 'everything' && handover === 'outbox') keepEmptyingOutbox();
  if (beforeAnswer !== 'everything' && handover === 'sweep') keepSweeping();
  plan(afternoon.slowMail.from, () => log.write({ at: simulation.now, kind: 'mail slow' }));
  plan(afternoon.slowMail.until, () => log.write({ at: simulation.now, kind: 'mail recovered' }));
  plan(afternoon.queueDown?.from, () => log.write({ at: simulation.now, kind: 'queue down' }));
  plan(afternoon.workersCrashAt, () => {
    log.write({ at: simulation.now, kind: 'workers crashed' });
    workers.crashHalf();
  });

  const totals = () => ({
    requests: answerTimes.length,
    poorRequests,
    serverSeconds: station.busySeconds,
    started: workers.started,
    failed: workers.failed,
  });
  const samples: Sample[] = [];
  let before = totals();
  for (let at = secondsPerSample; at <= end; at += secondsPerSample) {
    simulation.runUntil(at);
    const now = totals();
    samples.push({
      at,
      requests: now.requests - before.requests,
      poorRequests: now.poorRequests - before.poorRequests,
      answeredWithin: percentile(answerTimes.slice(before.requests), most),
      serversBusy: Math.min(
        1,
        (now.serverSeconds - before.serverSeconds) /
          (servers * requestsPerServer * secondsPerSample),
      ),
      waitingForServers: station.waiting,
      jobsWaiting: queue.size + outbox.length,
      oldestJob: queue.oldestSentAt === undefined ? 0 : at - queue.oldestSentAt,
      workersBusy: workers.busy / design.workers,
      jobsStarted: now.started - before.started,
      jobsFailed: now.failed - before.failed,
      mailSeconds: mail.seconds,
      emails: orders.reduce((sum, { emails }) => sum + emails, 0),
      wrongEmails: countWrongEmails(orders),
    });
    before = now;
  }

  const saved = orders.filter(({ isSaved }) => isSaved);
  return {
    samples,
    log,
    orders,
    requests: answerTimes.length,
    poorRequests,
    answeredWithin: percentile(answerTimes, most),
    confirmedWithin: percentile(
      saved
        .filter(({ isSetAside }) => !isSetAside)
        .map(({ at, firstEmailAt }) => (firstEmailAt ?? end) - at),
      most,
    ),
    scarceSold: sold,
    oversold: Math.max(0, sold - afternoon.scarce.stock),
    lost: saved.filter((order) => isLost(order, design)),
    wrongEmails: countWrongEmails(orders),
  };
}

/** Whether the customer will never hear about an order, and nobody in the shop will either. */
function isLost(order: Order, design: Design): boolean {
  if (order.emails > 0 || order.isSetAside) return false;
  // A job that's acknowledged first is gone when it fails, so it never gets as far as that.
  const setsAside = design.acknowledge === 'after' && design.onFailure === 'set-aside';
  if (order.isBroken && !setsAside) {
    // It can keep going round, but it will never work.
    return order.pending === 0 || order.invoiceFailures > triesBeforeSetAside;
  }
  return order.pending === 0 && !isSweptUp(design);
}

const isSweptUp = ({ beforeAnswer, handover }: Design) =>
  beforeAnswer !== 'everything' && handover === 'sweep';

function countWrongEmails(orders: readonly Order[]): number {
  return orders.reduce(
    (sum, { emails, isRefused }) => sum + (isRefused ? emails : Math.max(0, emails - 1)),
    0,
  );
}
