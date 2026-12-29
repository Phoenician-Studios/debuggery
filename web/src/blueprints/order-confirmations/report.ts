import type { LogLine } from '../../catalog/incidentRecording.ts';
import { count } from '../lab/format.ts';
import type { Report, Table } from '../lab/report.ts';
import type { Afternoon } from './afternoon.ts';
import type { Design } from './design.ts';
import type { EventKind, LogEvent } from './log.ts';
import type { Order } from './order.ts';
import { simulate, type Outcome, type Sample } from './simulate.ts';
import { checkTargets } from './targets.ts';
import { findWeakSpots } from './weakSpots.ts';
import { clockTime } from './words.ts';

export type AfternoonReport = Report<Sample>;

const rowsShown = 12;

const lineFor: Record<EventKind, Pick<LogLine, 'level' | 'message'>> = {
  'order saved': { level: 'info', message: 'order saved' },
  'order refused': { level: 'info', message: 'order not saved, sold out' },
  'checkout failed': { level: 'error', message: 'checkout failed, customer left' },
  oversold: { level: 'warn', message: 'order saved, more sold than in stock' },
  'job sent': { level: 'info', message: 'job sent to queue' },
  'job not sent': { level: 'error', message: 'queue unreachable, job not sent' },
  'email sent': { level: 'info', message: 'confirmation delivered' },
  'email sent again': { level: 'warn', message: 'confirmation delivered again' },
  'email without order': { level: 'warn', message: 'confirmation delivered, no such order' },
  'repeat refused': { level: 'info', message: 'mail provider knows this key, not sent again' },
  'repeat skipped': { level: 'info', message: 'confirmation already recorded, job skipped' },
  'email failed': { level: 'error', message: 'mail provider returned 503' },
  'invoice failed': { level: 'error', message: 'invoice not made, gift note has no text' },
  'job dropped': { level: 'warn', message: 'job failed, not tried again' },
  'email given up': { level: 'warn', message: 'confirmation failed, not tried again' },
  'job set aside': { level: 'warn', message: 'job moved to dead-letter queue' },
  'job handed out again': { level: 'warn', message: 'no acknowledgement, job delivered again' },
  'job lost in crash': { level: 'warn', message: 'worker stopped, its job was acknowledged' },
  'order found without email': { level: 'warn', message: 'order has no confirmation, job sent' },
  'mail slow': { level: 'warn', message: 'mail provider is slow' },
  'mail recovered': { level: 'info', message: 'mail provider is back to normal' },
  'workers crashed': { level: 'error', message: 'half of the workers stopped' },
  'queue down': { level: 'error', message: 'queue takes no new jobs' },
};

export function reportOn(design: Design, afternoon: Afternoon): AfternoonReport {
  const outcome = simulate(design, afternoon);
  const targets = checkTargets(design, outcome);
  return {
    targets,
    weakSpots: findWeakSpots(outcome, targets),
    samples: outcome.samples,
    answeredWithin: outcome.answeredWithin,
    logs: outcome.log.lines.map(toLine),
    tables: [
      lostTable(outcome),
      wrongEmailsTable(outcome),
      setAsideTable(outcome),
      stockTable(outcome, afternoon),
    ],
  };
}

function toLine({ at, kind, order, took, delivery }: LogEvent): LogLine {
  return {
    at: clockTime(at),
    ...lineFor[kind],
    fields: {
      ...(order !== undefined && { order }),
      ...(took !== undefined && { ms: Math.round(took * 1000) }),
      ...(delivery !== undefined && { delivery }),
    },
  };
}

function lostTable({ lost }: Outcome): Table {
  return {
    name: 'orders_without_confirmation',
    about: lost.length
      ? `${count(lost.length)} orders will never get a confirmation, and nobody knows. These are the first.`
      : 'Every order has its confirmation, or still will.',
    columns: ['order', 'placed_at', 'emails'],
    rows: rowsOf(lost, ({ id, at, emails }) => [id, clockTime(at), emails]),
  };
}

function wrongEmailsTable({ orders }: Outcome): Table {
  const wrong = orders.filter(({ emails, isRefused }) => emails > (isRefused ? 0 : 1));
  return {
    name: 'wrong_emails',
    about: wrong.length
      ? `${count(wrong.length)} orders got more emails than they should. These are the first.`
      : 'Nobody got an email they shouldn’t have.',
    columns: ['order', 'placed_at', 'saved', 'emails'],
    rows: rowsOf(wrong, ({ id, at, isSaved, emails }) => [
      id,
      clockTime(at),
      isSaved ? 'yes' : 'no',
      emails,
    ]),
  };
}

function setAsideTable({ orders }: Outcome): Table {
  const setAside = orders.filter(({ isSetAside }) => isSetAside);
  return {
    name: 'dead_letters',
    about: setAside.length
      ? `${count(setAside.length)} jobs wait here for a person to look at them. These are the first.`
      : 'No job was set aside for a person.',
    columns: ['order', 'placed_at', 'gift_note'],
    rows: rowsOf(setAside, ({ id, at, isBroken }) => [
      id,
      clockTime(at),
      isBroken ? 'empty' : 'fine',
    ]),
  };
}

function stockTable({ scarceSold }: Outcome, { scarce }: Afternoon): Table {
  return {
    name: 'stock',
    about: 'The plant that everyone wanted.',
    columns: ['plant', 'in_stock_at_start', 'sold'],
    rows: [['string of hearts', count(scarce.stock), count(scarceSold)]],
  };
}

const rowsOf = (orders: readonly Order[], row: (order: Order) => (string | number | null)[]) =>
  orders.slice(0, rowsShown).map(row);
