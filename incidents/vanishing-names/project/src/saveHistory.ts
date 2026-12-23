import type { DatabaseSync } from 'node:sqlite';
import type { Clock } from './clock.ts';
import type { Shifts } from './shifts.ts';

export interface SavedVersion {
  scheduleId: string;
  version: number;
  basedOn: number;
  savedBy: string;
  shifts: Shifts;
}

/** Keeps a copy of every version of every schedule, and who saved it. */
export class SaveHistory {
  private readonly db: DatabaseSync;
  private readonly clock: Clock;

  constructor(db: DatabaseSync, clock: Clock) {
    this.db = db;
    this.clock = clock;
    db.exec(`
      CREATE TABLE saves (
        id INTEGER PRIMARY KEY,
        schedule_id TEXT NOT NULL,
        version INTEGER NOT NULL,
        based_on INTEGER NOT NULL,
        saved_by TEXT NOT NULL,
        morning TEXT NOT NULL,
        lunch TEXT NOT NULL,
        evening TEXT NOT NULL,
        saved_at TEXT NOT NULL
      )
    `);
  }

  add({ scheduleId, version, basedOn, savedBy, shifts }: SavedVersion): void {
    this.db
      .prepare('INSERT INTO saves VALUES (NULL, ?, ?, ?, ?, ?, ?, ?, ?)')
      .run(
        scheduleId,
        version,
        basedOn,
        savedBy,
        shifts.morning.join(', '),
        shifts.lunch.join(', '),
        shifts.evening.join(', '),
        this.clock.now().toISOString(),
      );
  }
}
