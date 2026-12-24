import type { DatabaseSync } from 'node:sqlite';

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

  take(tea: string, boxes: number): void {
    this.db.prepare('UPDATE stock SET boxes_now = boxes_now - ? WHERE tea = ?').run(boxes, tea);
  }

  boxesOf(tea: string): number {
    const row = this.db.prepare('SELECT boxes_now AS boxes FROM stock WHERE tea = ?').get(tea);
    if (!row) throw new Error(`We don't sell ${tea}`);
    return Number(row.boxes);
  }
}
