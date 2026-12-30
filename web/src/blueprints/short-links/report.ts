import type { LogLine } from '../../catalog/incidentRecording.ts';
import { count } from '../lab/format.ts';
import type { Report, Table } from '../lab/report.ts';
import type { Design } from './design.ts';
import type { EventKind, LogEvent } from './log.ts';
import type { Morning } from './morning.ts';
import { simulate, type Outcome, type Sample } from './simulate.ts';
import { checkTargets } from './targets.ts';
import { findWeakSpots } from './weakSpots.ts';
import { clockTime } from './words.ts';

export type MorningReport = Report<Sample>;

const rowsShown = 12;

const lineFor: Record<EventKind, Pick<LogLine, 'level' | 'message'>> = {
  'link sent': { level: 'info', message: 'redirect sent' },
  'link read': { level: 'info', message: 'not in cache, link read from database' },
  'click failed': { level: 'error', message: 'request failed' },
  'link saved': { level: 'info', message: 'new link saved' },
  'code taken': { level: 'info', message: 'code already in use, picking another' },
  'link replaced': { level: 'warn', message: 'new link saved, row already existed' },
  'link not saved': { level: 'error', message: 'new link not saved, no free code found' },
  'link turned away': { level: 'error', message: 'new link not saved, servers full' },
  'link taken down': { level: 'info', message: 'link reported and taken down' },
  'taken-down link sent': { level: 'warn', message: 'redirect sent from cache, link is gone' },
  'codes guessed': { level: 'warn', message: 'one visitor tried 1,000 codes' },
  'read on air': { level: 'info', message: 'link read on air' },
  'cache restarted': { level: 'error', message: 'cache restarted, empty' },
};

export function reportOn(design: Design, morning: Morning): MorningReport {
  const outcome = simulate(design, morning);
  const targets = checkTargets(design, outcome);
  return {
    targets,
    weakSpots: findWeakSpots(outcome, targets),
    samples: outcome.samples,
    answeredWithin: outcome.answeredWithin,
    logs: outcome.log.lines.map(toLine),
    tables: [busiestTable(outcome), replacedTable(outcome), takenDownTable(outcome)],
  };
}

function toLine({ at, kind, code, took, opened }: LogEvent): LogLine {
  return {
    at: clockTime(at),
    ...lineFor[kind],
    fields: {
      ...(code !== undefined && { code }),
      ...(took !== undefined && { ms: Math.round(took * 1000) }),
      ...(opened !== undefined && { opened }),
    },
  };
}

function busiestTable({ popular }: Outcome): Table {
  return {
    name: 'busiest_links',
    about: 'The most clicked links, and how often the database had to read each of them.',
    columns: ['code', 'clicks', 'reads'],
    rows: popular.map(({ code, clicks, databaseReads }) => [
      code,
      count(clicks),
      count(databaseReads),
    ]),
  };
}

function replacedTable({ replaced, linksSaved }: Outcome): Table {
  return {
    name: 'replaced_links',
    about: replaced.length
      ? `${count(replaced.length)} of ${count(linksSaved)} new links took a code from another. These are the first.`
      : 'No link lost its code to a new one.',
    columns: ['code', 'replaced_at'],
    rows: replaced.slice(0, rowsShown).map(({ code, at }) => [code, clockTime(at)]),
  };
}

function takenDownTable({ takenDown }: Outcome): Table {
  return {
    name: 'links_taken_down',
    about: 'Links that were reported, and the last time each one still sent somebody on.',
    columns: ['code', 'taken_down_at', 'last_sent_at'],
    rows: takenDown
      .slice(0, rowsShown)
      .map(({ code, at, lastSentAt }) => [
        code,
        clockTime(at),
        lastSentAt === null ? null : clockTime(lastSentAt),
      ]),
  };
}
