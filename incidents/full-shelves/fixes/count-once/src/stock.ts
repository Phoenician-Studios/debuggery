import type { DatabaseSync } from 'node:sqlite';
import type { Order } from './orders.ts';

/** How many boxes of each tea we have. The website shows these numbers. */
export class Stock {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  /** Sets a tea to what somebody counted on the shelf. */
  count(tea: string, boxes: number): void {
    this.db.prepare('INSERT INTO stock VALUES (?, ?, ?)').run(tea, boxes, boxes);
  }

  /** Lowers the stock for an order. Calling it again for the same order changes nothing. */
  takeFor({ id, tea, boxes }: Order): void {
    this.db.exec('BEGIN');
    try {
      const { changes } = this.db
        .prepare('INSERT OR IGNORE INTO counted_orders VALUES (?)')
        .run(id);
      if (changes === 1) {
        this.db.prepare('UPDATE stock SET boxes_now = boxes_now - ? WHERE tea = ?').run(boxes, tea);
      }
      this.db.exec('COMMIT');
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  boxesOf(tea: string): number {
    const row = this.db.prepare('SELECT boxes_now AS boxes FROM stock WHERE tea = ?').get(tea);
    if (!row) throw new Error(`We don't sell ${tea}`);
    return Number(row.boxes);
  }
}
