import type { DatabaseSync } from 'node:sqlite';
import type { Clock } from './clock.ts';

/** Keeps a record of every folder somebody opened or tried to open. */
export class AccessRecord {
  private readonly db: DatabaseSync;
  private readonly clock: Clock;

  constructor(db: DatabaseSync, clock: Clock) {
    this.db = db;
    this.clock = clock;
  }

  add(person: string, folder: string, result: 'opened' | 'refused'): void {
    this.db
      .prepare('INSERT INTO access_record VALUES (NULL, ?, ?, ?, ?)')
      .run(person, folder, result, this.clock.now().toISOString());
  }
}
