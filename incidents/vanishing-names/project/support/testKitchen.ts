import { DatabaseSync } from 'node:sqlite';
import type { LogFields } from '../src/log.ts';
import { SaveHistory } from '../src/saveHistory.ts';
import { ScheduleEditor } from '../src/scheduleEditor.ts';
import { openSchedulePage } from '../src/schedulePage.ts';
import { Schedules } from '../src/schedules.ts';
import { Server } from '../src/server.ts';
import { TestClock } from './testClock.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'warn';
  message: string;
  fields: LogFields;
}

/** The kitchen's schedules on an empty database, with a clock we control. */
export function openTestKitchen(start = '2026-11-13T09:00:00Z') {
  const clock = new TestClock(start);
  const db = new DatabaseSync(':memory:');
  const lines: LogLine[] = [];
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) =>
    void lines.push({ at: clock.now().toISOString(), level, message, fields });
  const log = { info: write('info'), warn: write('warn') };

  const schedules = new Schedules(db);
  const server = new Server({ schedules, history: new SaveHistory(db, clock), log });
  return {
    clock,
    db,
    lines,
    schedules,
    openPage: (id: string, coordinator: string) =>
      openSchedulePage(id, coordinator, { server, clock }),
    /** The page as it was before autosave: nothing is saved until somebody presses Save. */
    openEditor: async (id: string, coordinator: string) =>
      new ScheduleEditor(server, coordinator, await server.open(id, coordinator)),
  };
}
