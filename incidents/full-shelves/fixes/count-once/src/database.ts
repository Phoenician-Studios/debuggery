import type { DatabaseSync } from 'node:sqlite';

export function createTables(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE stock (
      tea TEXT PRIMARY KEY,
      counted_monday INTEGER NOT NULL,
      boxes_now INTEGER NOT NULL
    );
    CREATE TABLE orders (
      id TEXT PRIMARY KEY,
      tea TEXT NOT NULL,
      boxes INTEGER NOT NULL,
      placed_at TEXT NOT NULL
    );
    CREATE TABLE counted_orders (
      order_id TEXT PRIMARY KEY
    );
    CREATE TABLE label_sheets (
      order_id TEXT PRIMARY KEY,
      labels INTEGER NOT NULL,
      saved_at TEXT NOT NULL
    );
  `);
}
