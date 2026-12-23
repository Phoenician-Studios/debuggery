import type { DatabaseSync } from 'node:sqlite';
import type { Shifts } from './shifts.ts';

export interface Schedule {
  id: string;
  /** Goes up by one with every save. */
  version: number;
  shifts: Shifts;
}

export interface ScheduleUpdate {
  id: string;
  shifts: Shifts;
  /** The version the coordinator's page had when they made their changes. */
  basedOn: number;
}

/** Somebody else saved the schedule in the meantime. */
export class SaveConflict extends Error {}

export class Schedules {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
    db.exec(`
      CREATE TABLE schedules (
        id TEXT PRIMARY KEY,
        version INTEGER NOT NULL,
        shifts TEXT NOT NULL
      )
    `);
  }

  create(id: string, shifts: Shifts): void {
    this.db.prepare('INSERT INTO schedules VALUES (?, 1, ?)').run(id, JSON.stringify(shifts));
  }

  get(id: string): Schedule {
    const row = this.db.prepare('SELECT version, shifts FROM schedules WHERE id = ?').get(id) as
      { version: number; shifts: string } | undefined;
    if (!row) throw new Error(`There's no schedule ${id}`);
    return { id, version: row.version, shifts: JSON.parse(row.shifts) as Shifts };
  }

  /** Saves the whole schedule and returns its new version. */
  save({ id, shifts, basedOn }: ScheduleUpdate): number {
    const { version } = this.get(id);
    const { changes } = this.db
      .prepare(
        'UPDATE schedules SET shifts = ?, version = version + 1 WHERE id = ? AND version = ?',
      )
      .run(JSON.stringify(shifts), id, version);
    if (changes === 0) throw new SaveConflict(`${id} has changed since version ${basedOn}`);
    return this.get(id).version;
  }
}
