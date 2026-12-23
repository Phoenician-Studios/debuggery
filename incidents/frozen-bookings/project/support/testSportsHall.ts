import { DatabaseSync } from 'node:sqlite';
import { ConnectionPool, type Connection } from '../src/connectionPool.ts';
import type { LogFields } from '../src/log.ts';
import { Server } from '../src/server.ts';
import { SimulatedClock } from './simulatedClock.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'warn';
  message: string;
  fields: LogFields;
}

const queryMs = 8;
const reportMs = 41_000;

/** The sports hall's booking server on an empty database, with a clock we control. */
export function openTestSportsHall(start = '2026-12-07T06:00:00Z') {
  const clock = new SimulatedClock(start);
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      court TEXT NOT NULL,
      slot TEXT NOT NULL,
      member TEXT NOT NULL,
      booked_at TEXT NOT NULL,
      UNIQUE (court, slot)
    );
    CREATE TABLE daily_visits (day TEXT PRIMARY KEY, page_views INTEGER NOT NULL);
  `);
  const lines: LogLine[] = [];
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) =>
    void lines.push({ at: clock.now().toISOString(), level, message, fields });
  const log = { info: write('info'), warn: write('warn') };

  const connect = (): Connection => ({
    query: async (sql, ...values) => {
      await clock.sleep(sql.includes('GROUP BY') ? reportMs : queryMs);
      return db.prepare(sql).all(...values);
    },
  });
  const countVisit = () =>
    void db
      .prepare(
        `INSERT INTO daily_visits VALUES (?, 1)
         ON CONFLICT DO UPDATE SET page_views = page_views + 1`,
      )
      .run(clock.now().toISOString().slice(0, 10));

  /** Starts the server again on the same database, with all of its connections free. */
  const startServer = (settings: { size?: number } = {}) => {
    const pool = new ConnectionPool({ connect, clock, log, ...settings });
    return new Server({ pool, clock, log, countVisit });
  };
  return { clock, db, lines, startServer };
}

/** What a request came back with, or undefined if it's still waiting. */
export async function resultOf<T>(
  request: Promise<T>,
  clock: SimulatedClock,
): Promise<T | undefined> {
  let result: T | undefined;
  request.then(
    (value) => (result = value),
    () => undefined,
  );
  await clock.finish();
  return result;
}
