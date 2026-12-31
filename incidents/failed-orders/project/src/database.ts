import type { DatabaseSync } from 'node:sqlite';

/** All our servers share one database, and a release doesn't touch it. */
export function createTables(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE orders (
      id TEXT PRIMARY KEY,
      wreath TEXT NOT NULL,
      deliver_on TEXT NOT NULL,
      placed_at TEXT NOT NULL
    );
  `);
}
