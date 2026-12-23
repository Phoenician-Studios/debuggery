import type { DatabaseSync } from 'node:sqlite';

export interface OfficeNote {
  subscriptionId: string;
  day: string;
  note: string;
}

/** Things for the office to sort out when it opens, such as a customer who needs a call. */
export class OfficeNotes {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(`
      CREATE TABLE office_notes (
        subscription_id TEXT NOT NULL,
        day TEXT NOT NULL,
        note TEXT NOT NULL
      )
    `);
  }

  add({ subscriptionId, day, note }: OfficeNote): void {
    this.db.prepare('INSERT INTO office_notes VALUES (?, ?, ?)').run(subscriptionId, day, note);
  }

  forDay(day: string): OfficeNote[] {
    return this.db
      .prepare(
        `SELECT subscription_id AS subscriptionId, day, note
         FROM office_notes WHERE day = ? ORDER BY subscription_id`,
      )
      .all(day) as unknown as OfficeNote[];
  }
}
