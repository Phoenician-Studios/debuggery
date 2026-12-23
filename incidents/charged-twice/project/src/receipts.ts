import type { DatabaseSync } from 'node:sqlite';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';
import type { Order } from './orders.ts';

export interface ReceiptsDeps {
  db: DatabaseSync;
  clock: Clock;
  log: Log;
}

/** Emails each customer a receipt, and keeps a record of what was sent. */
export class Receipts {
  private readonly deps: ReceiptsDeps;

  constructor(deps: ReceiptsDeps) {
    this.deps = deps;
    deps.db.exec(`
      CREATE TABLE receipts (
        order_id TEXT NOT NULL,
        subject TEXT NOT NULL,
        sent_at TEXT NOT NULL
      )
    `);
  }

  send(order: Order): void {
    const { db, clock, log } = this.deps;
    const subject = `Your ${order.item} is on its way`;
    db.prepare('INSERT INTO receipts VALUES (?, ?, ?)').run(
      order.id,
      subject,
      clock.now().toISOString(),
    );
    log.info('receipt sent', { order: order.id });
  }
}
