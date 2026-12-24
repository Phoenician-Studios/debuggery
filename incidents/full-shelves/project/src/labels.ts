import type { DatabaseSync } from 'node:sqlite';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';
import type { Order } from './orders.ts';

/** A page for the printer with a label for every box, photo included. */
export interface LabelSheet {
  labels: number;
  megabytes: number;
}

export interface LabelsDeps {
  db: DatabaseSync;
  clock: Clock;
  log: Log;
  /** Draws a sheet, which takes about half a second for each box. */
  draw: (order: Order) => Promise<LabelSheet>;
  /** How much memory the worker is using. */
  memoryMb: () => number;
  /** The sheets made so far, by order. */
  sheets: Map<string, LabelSheet>;
}

/** Makes the labels that the packers stick on the boxes. */
export class Labels {
  private readonly deps: LabelsDeps;

  constructor(deps: LabelsDeps) {
    this.deps = deps;
  }

  async make(order: Order): Promise<void> {
    const { db, clock, log, draw, memoryMb, sheets } = this.deps;
    const sheet = await draw(order);
    sheets.set(order.id, sheet);
    db.prepare('INSERT OR REPLACE INTO label_sheets VALUES (?, ?, ?)').run(
      order.id,
      sheet.labels,
      clock.now().toISOString(),
    );
    log.info('labels ready', { order: order.id, labels: sheet.labels, memory_mb: memoryMb() });
  }

  /** For when the printer eats a page. */
  async reprint(order: Order): Promise<LabelSheet> {
    return this.deps.sheets.get(order.id) ?? this.deps.draw(order);
  }
}
