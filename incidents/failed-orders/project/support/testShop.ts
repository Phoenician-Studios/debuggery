import { DatabaseSync } from 'node:sqlite';
import { createTables } from '../src/database.ts';
import type { LogFields } from '../src/log.ts';
import type { Order } from '../src/orders.ts';
import { createShop } from '../src/shop.ts';
import { SimulatedClock } from './simulatedClock.ts';
import { StandInPlatform, type Surroundings } from './standInPlatform.ts';
import { Traffic } from './traffic.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'error';
  message: string;
  fields: LogFields;
}

export interface TestShopOptions {
  start?: string;
  /** How long the next payment takes. */
  nextPaymentMs?: () => number;
  /** Leaves out what an earlier version of the code didn't write yet. */
  writes?: (server: string, message: string) => boolean;
}

/** The flower shop on an empty database, with a platform that can release new versions of it. */
export function openTestShop({
  start = '2026-12-14T08:00:00Z',
  nextPaymentMs = () => 1_800,
  writes = () => true,
}: TestShopOptions = {}) {
  const traffic = new Traffic();
  const clock = new SimulatedClock(start, traffic);
  const db = new DatabaseSync(':memory:');
  createTables(db);
  const lines: LogLine[] = [];

  const createServer = ({ name, clock: serverClock, process }: Surroundings) => {
    const write =
      (level: LogLine['level']) =>
      (message: string, fields: LogFields = {}) => {
        if (!writes(name, message)) return;
        const at = clock.now().toISOString();
        lines.push({ at, level, message, fields: { server: name, ...fields } });
      };
    const log = { info: write('info'), error: write('error') };
    const payments = { charge: () => serverClock.sleep(nextPaymentMs()) };
    return createShop({ db, payments, clock: serverClock, log, process });
  };
  const platform = new StandInPlatform({ clock, traffic, createServer });

  return {
    clock,
    lines,
    platform,
    balancerRecord: platform.balancerRecord,
    release: (version: string) => void platform.release(version),
    placeOrderAt: (moment: string | number, order: Order) =>
      clock.at(moment, () => void platform.order(order)),
    savedOrders: () =>
      db
        .prepare('SELECT id FROM orders ORDER BY placed_at')
        .all()
        .map(({ id }) => id),
  };
}
