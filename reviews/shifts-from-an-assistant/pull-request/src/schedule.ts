import type { DatabaseSync } from 'node:sqlite';

export interface Shift {
  id: string;
  job: string;
  /** In UTC, such as 2026-05-08T22:30:00.000Z. */
  startsAt: string;
  play: string;
  /** What the play is about, in 200 to 300 words. */
  synopsis: string;
}

const shiftColumns = 'shifts.id, job, starts_at AS startsAt, title AS play, synopsis';

export class Schedule {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  /** The shifts that nobody has taken yet, soonest first. The website shows a card for each one. */
  openShifts(from: Date, until: Date): Shift[] {
    const rows = this.db
      .prepare(
        `SELECT ${shiftColumns} FROM shifts JOIN plays ON plays.id = play_id
         WHERE volunteer_id IS NULL AND starts_at > ? AND starts_at < ? ORDER BY starts_at`,
      )
      .all(from.toISOString(), until.toISOString());
    return rows as unknown as Shift[];
  }

  /** What a volunteer has taken, without the shifts that are over or have started. */
  shiftsOf(volunteerId: string, from: Date): Shift[] {
    const rows = this.db
      .prepare(
        `SELECT ${shiftColumns} FROM shifts JOIN plays ON plays.id = play_id
         WHERE volunteer_id = ? AND starts_at > ? ORDER BY starts_at`,
      )
      .all(volunteerId, from.toISOString());
    return rows as unknown as Shift[];
  }

  /** Returns whether it worked. It doesn't if the shift has started or somebody else has it. */
  take(shiftId: string, volunteerId: string, now: Date): boolean {
    const { changes } = this.db
      .prepare(
        `UPDATE shifts SET volunteer_id = ?
         WHERE id = ? AND volunteer_id IS NULL AND starts_at > ?`,
      )
      .run(volunteerId, shiftId, now.toISOString());
    return changes === 1;
  }

  drop(shiftId: string, volunteerId: string): void {
    this.db
      .prepare('UPDATE shifts SET volunteer_id = NULL WHERE id = ? AND volunteer_id = ?')
      .run(shiftId, volunteerId);
  }
}
