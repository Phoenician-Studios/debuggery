import type { DatabaseSync } from 'node:sqlite';

export interface Subscription {
  id: string;
  customer: string;
  box: 'small' | 'large';
  neighborhood: string;
  /** The weekday it's delivered on: Mon, Tue, Wed and so on. */
  weekday: string;
  /** The first day the customer wants boxes again, if they're having a break. */
  pausedUntil: string | null;
}

export class Subscriptions {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(`
      CREATE TABLE subscriptions (
        id TEXT PRIMARY KEY,
        customer TEXT NOT NULL,
        box TEXT NOT NULL,
        neighborhood TEXT NOT NULL,
        weekday TEXT NOT NULL,
        paused_until TEXT
      )
    `);
  }

  add({ id, customer, box, neighborhood, weekday, pausedUntil }: Subscription): void {
    this.db
      .prepare('INSERT INTO subscriptions VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, customer, box, neighborhood, weekday, pausedUntil);
  }

  /** Every subscription for a weekday, including the ones on a break. */
  forWeekday(weekday: string): Subscription[] {
    return this.db
      .prepare(
        `SELECT id, customer, box, neighborhood, weekday, paused_until AS pausedUntil
         FROM subscriptions WHERE weekday = ? ORDER BY id`,
      )
      .all(weekday) as unknown as Subscription[];
  }
}
