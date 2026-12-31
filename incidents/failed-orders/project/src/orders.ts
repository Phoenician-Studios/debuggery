import type { DatabaseSync } from 'node:sqlite';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';
import type { Payments } from './payments.ts';

export interface Order {
  /** The website numbers an order before it sends it to us. */
  id: string;
  wreath: string;
  deliverOn: string;
}

export interface OrderDeps {
  db: DatabaseSync;
  payments: Payments;
  clock: Clock;
  log: Log;
}

/** Takes the payment, and saves the order once it's paid. */
export async function takeOrder(order: Order, deps: OrderDeps): Promise<void> {
  const { db, payments, clock, log } = deps;
  log.info('order received', { order: order.id });

  await payments.charge(order);
  db.prepare('INSERT INTO orders VALUES (?, ?, ?, ?)').run(
    order.id,
    order.wreath,
    order.deliverOn,
    clock.now().toISOString(),
  );
  log.info('order saved', { order: order.id });
}
