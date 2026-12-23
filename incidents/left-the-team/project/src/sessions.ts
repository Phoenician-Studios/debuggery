import type { DatabaseSync } from 'node:sqlite';

/** Who is signed in. */
export class Sessions {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  start(person: string): number {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO sessions VALUES (NULL, ?)')
      .run(person);
    return Number(lastInsertRowid);
  }

  personFor(session: number): string | undefined {
    const row = this.db.prepare('SELECT person FROM sessions WHERE id = ?').get(session);
    return row ? String(row.person) : undefined;
  }
}
