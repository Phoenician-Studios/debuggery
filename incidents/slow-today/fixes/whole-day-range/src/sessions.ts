import type { Database } from './database.ts';

export interface Session {
  charger: number;
  startedAt: string;
  kwh: number;
}

/** Reads what was charged at one site. Days and months look like 2026-12-10 and 2026-12. */
export class Sessions {
  private readonly db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  onDay(siteId: number, day: string): Promise<Session[]> {
    return this.db.query<Session>(
      `select charger, started_at::text as "startedAt", kwh::float
       from charging_sessions
       where site_id = $1 and started_at >= $2::date and started_at < $2::date + interval '1 day'
       order by started_at`,
      [siteId, day],
    );
  }

  inMonth(siteId: number, month: string): Promise<Session[]> {
    return this.db.query<Session>(
      `select charger, started_at::text as "startedAt", kwh::float
       from charging_sessions
       where site_id = $1 and started_at >= $2::date and started_at < $2::date + interval '1 month'
       order by started_at`,
      [siteId, `${month}-01`],
    );
  }
}
