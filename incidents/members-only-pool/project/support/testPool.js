import { Lanes } from '../src/lanes.js';
import { Members } from '../src/members.js';
import { startServer } from '../src/server.js';

/** The pool with two members, no bookings and a clock we control. */
export function openTestPool() {
  let time = '2026-12-08T09:00:00Z';
  const clock = { now: () => time };
  const lines = [];
  const write = (level) => (message, fields) => lines.push({ at: time, level, message, fields });
  const log = { info: write('info'), warn: write('warn') };
  const lanes = new Lanes();
  const members = new Members(['M-118', 'M-240']);
  return {
    lanes,
    lines,
    moveTo: (moment) => (time = moment),
    start: (settings, version = 1) =>
      startServer({ version, settings, members, lanes, clock, log }),
  };
}
