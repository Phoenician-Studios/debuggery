import { DatabaseSync } from 'node:sqlite';
import { giveAgainAfterMs } from '../src/config.ts';
import { createTables } from '../src/database.ts';
import { Labels, type LabelSheet } from '../src/labels.ts';
import type { LogFields } from '../src/log.ts';
import { Orders, type Order } from '../src/orders.ts';
import { Stock } from '../src/stock.ts';
import { Worker } from '../src/worker.ts';
import { FakeQueue } from './fakeQueue.ts';
import { SimulatedClock } from './simulatedClock.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'error';
  message: string;
  fields: LogFields;
}

const msPerLabel = 500;
const mbPerLabel = 5;
const emptyWorkerMb = 110;
const memoryLimitMb = 512;
const restartAfterMs = 10_000;

/** The tea shop on an empty database, with a worker that can be stopped at any moment. */
export function openTestTeaShop(start = '2026-12-08T08:00:00Z') {
  const clock = new SimulatedClock(start);
  const db = new DatabaseSync(':memory:');
  createTables(db);
  const lines: LogLine[] = [];
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) =>
    void lines.push({ at: clock.now().toISOString(), level, message, fields });
  const log = { info: write('info'), error: write('error') };

  const queue = new FakeQueue(clock, giveAgainAfterMs);
  const orders = new Orders(db);
  const stock = new Stock(db);
  let running: symbol | null = null;

  /** Starts a worker with an empty memory. Whatever the last one was doing is gone. */
  const startWorker = ({ sheets = new Map<string, LabelSheet>() } = {}) => {
    const self = Symbol('worker');
    running = self;
    const isAlive = () => running === self;
    const memoryMb = () =>
      [...sheets.values()].reduce((sum, { megabytes }) => sum + megabytes, emptyWorkerMb);

    const draw = async ({ boxes }: Order): Promise<LabelSheet> => {
      const megabytes = boxes * mbPerLabel;
      await clock.sleep((boxes * msPerLabel) / 2);
      if (isAlive() && memoryMb() + megabytes > memoryLimitMb) runOutOfMemory();
      await clock.sleep((boxes * msPerLabel) / 2);
      return isAlive() ? { labels: boxes, megabytes } : new Promise<never>(() => {});
    };
    const labels = new Labels({ db, clock, log, draw, memoryMb, sheets });
    log.info('worker started', { memory_mb: memoryMb() });
    void new Worker({ queue: queue.connect(isAlive), orders, stock, labels, log }).run();
  };
  const stopWorker = () => void (running = null);

  const runOutOfMemory = () => {
    log.error('worker stopped', { exit_code: 137 });
    stopWorker();
    void clock.sleep(restartAfterMs).then(() => startWorker());
  };

  const placeOrder = (order: Order) => {
    orders.add(order, clock.now());
    queue.send(order.id);
  };
  const labelSheets = () =>
    db
      .prepare('SELECT order_id FROM label_sheets ORDER BY order_id')
      .all()
      .map((row) => row.order_id);

  return {
    clock,
    db,
    lines,
    log,
    queue,
    stock,
    placeOrder,
    startWorker,
    stopWorker,
    labelSheets,
  };
}
