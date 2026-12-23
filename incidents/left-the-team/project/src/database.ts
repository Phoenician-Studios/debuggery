import type { DatabaseSync } from 'node:sqlite';

export function createTables(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE members (team TEXT NOT NULL, person TEXT NOT NULL, PRIMARY KEY (team, person));
    CREATE TABLE team_folders (team TEXT NOT NULL, folder TEXT NOT NULL, PRIMARY KEY (team, folder));
    CREATE TABLE shares (
      folder TEXT NOT NULL,
      person TEXT NOT NULL,
      shared_by TEXT NOT NULL,
      PRIMARY KEY (folder, person)
    );
    CREATE TABLE sessions (id INTEGER PRIMARY KEY, person TEXT NOT NULL);
    CREATE TABLE access_record (
      id INTEGER PRIMARY KEY,
      person TEXT NOT NULL,
      folder TEXT NOT NULL,
      result TEXT NOT NULL,
      at TEXT NOT NULL
    );
  `);
}
