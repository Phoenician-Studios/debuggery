import { DatabaseSync } from 'node:sqlite';
import { AccessRecord } from '../src/accessRecord.ts';
import { createTables } from '../src/database.ts';
import { FileServer } from '../src/fileServer.ts';
import type { LogFields } from '../src/log.ts';
import { Permissions } from '../src/permissions.ts';
import { Sessions } from '../src/sessions.ts';
import { Shares } from '../src/shares.ts';
import { Teams } from '../src/teams.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'warn';
  message: string;
  fields: LogFields;
}

/** The studio's file server on an empty database, with a clock we control. */
export function openTestStudio(start = '2026-11-16T09:00:00Z') {
  let time = new Date(start);
  const clock = { now: () => time };
  const db = new DatabaseSync(':memory:');
  createTables(db);
  const lines: LogLine[] = [];
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) =>
    void lines.push({ at: time.toISOString(), level, message, fields });
  const log = { info: write('info'), warn: write('warn') };

  /** Starts the server on the same database. A new server doesn't remember any answers. */
  const startServer = (settings: { rememberMs?: number } = {}) => {
    const permissions = new Permissions({ db, clock, log, ...settings });
    const sessions = new Sessions(db);
    return {
      files: new FileServer({
        sessions,
        permissions,
        accessRecord: new AccessRecord(db, clock),
        log,
      }),
      teams: new Teams({ db, permissions, log }),
      shares: new Shares(db, permissions),
    };
  };
  return { db, lines, startServer, moveTo: (moment: string) => void (time = new Date(moment)) };
}
