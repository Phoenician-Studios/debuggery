import { DatabaseSync } from 'node:sqlite';
import { printLabels, type LabelPrinter } from '../src/labels.ts';
import type { LogFields } from '../src/log.ts';
import { OfficeNotes } from '../src/officeNotes.ts';
import { makePackingList } from '../src/packingJob.ts';
import { PackingList } from '../src/packingList.ts';
import { Subscriptions, type Subscription } from '../src/subscriptions.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'warn';
  message: string;
  fields: LogFields;
}

const msPerLine = 40;

/** Prints until its paper runs out. */
class TestPrinter implements LabelPrinter {
  paper = Infinity;

  print(labels: readonly string[]): number {
    return Math.min(labels.length, this.paper);
  }
}

/** The packing job on an empty database, with a clock and a label printer we control. */
export function openTestDepot(subscribers: readonly Subscription[]) {
  const db = new DatabaseSync(':memory:');
  const subscriptions = new Subscriptions(db);
  const packingList = new PackingList(db);
  const officeNotes = new OfficeNotes(db);
  for (const subscriber of subscribers) subscriptions.add(subscriber);

  const lines: LogLine[] = [];
  let time = 0;
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) => {
    lines.push({ at: new Date(time).toISOString(), level, message, fields });
    time += msPerLine;
  };
  const log = { info: write('info'), warn: write('warn') };
  const printer = new TestPrinter();

  return {
    db,
    lines,
    packingList,
    officeNotes,
    printer,
    setTime: (at: string) => void (time = Date.parse(at)),
    makeList: (day: string) =>
      makePackingList(day, { subscriptions, packingList, officeNotes, log }),
    printLabels: (day: string) => printLabels(day, { packingList, printer, log }),
  };
}

/** A subscriber with nothing unusual about them. */
export function subscriber(id: string, changes: Partial<Subscription> = {}): Subscription {
  return {
    id,
    customer: 'Ines',
    box: 'small',
    neighborhood: 'Northside',
    weekday: 'Thu',
    pausedUntil: null,
    ...changes,
  };
}
