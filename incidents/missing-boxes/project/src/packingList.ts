import type { DatabaseSync } from 'node:sqlite';

export interface PackedBox {
  subscriptionId: string;
  /** The delivery day, such as 2026-10-08. */
  day: string;
  box: string;
  van: string;
}

/** What the depot reads each morning to fill the boxes and load the vans. */
export class PackingList {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(`
      CREATE TABLE packing_list (
        subscription_id TEXT NOT NULL,
        day TEXT NOT NULL,
        box TEXT NOT NULL,
        van TEXT NOT NULL,
        PRIMARY KEY (subscription_id, day)
      )
    `);
  }

  add({ subscriptionId, day, box, van }: PackedBox): void {
    this.db
      .prepare('INSERT INTO packing_list VALUES (?, ?, ?, ?)')
      .run(subscriptionId, day, box, van);
  }

  forDay(day: string): PackedBox[] {
    return this.db
      .prepare(
        `SELECT subscription_id AS subscriptionId, day, box, van
         FROM packing_list WHERE day = ? ORDER BY subscription_id`,
      )
      .all(day) as unknown as PackedBox[];
  }
}
