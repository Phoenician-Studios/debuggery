import type { Subscription } from '../src/subscriptions.ts';
import { openTestDepot, subscriber } from '../support/testDepot.ts';

export const wednesday = '2026-10-07';
export const thursday = '2026-10-08';

export const subscribers: Subscription[] = [
  subscriber('S-101', { customer: 'Ines', neighborhood: 'Northside', weekday: 'Wed' }),
  subscriber('S-102', {
    customer: 'Tomas',
    neighborhood: 'Eastgate',
    weekday: 'Thu',
    box: 'large',
  }),
  subscriber('S-103', { customer: 'Adaeze', neighborhood: 'Westfield', weekday: 'Wed' }),
  subscriber('S-104', { customer: 'Jonah', neighborhood: 'Northside', weekday: 'Thu' }),
  subscriber('S-105', { customer: 'Mei', neighborhood: 'Eastgate', weekday: 'Wed', box: 'large' }),
  subscriber('S-106', {
    customer: 'Priya',
    neighborhood: 'Westfield',
    weekday: 'Thu',
    pausedUntil: '2026-10-22',
  }),
  subscriber('S-107', { customer: 'Oskar', neighborhood: 'Eastgate', weekday: 'Thu' }),
  subscriber('S-108', {
    customer: 'Lucia',
    neighborhood: 'Northside',
    weekday: 'Wed',
    pausedUntil: '2026-10-14',
  }),
  subscriber('S-109', { customer: 'Sam', neighborhood: 'Westfield', weekday: 'Thu', box: 'large' }),
  subscriber('S-110', { customer: 'Femi', neighborhood: 'Eastgate', weekday: 'Wed' }),
  subscriber('S-111', { customer: 'Hana', neighborhood: 'Northside', weekday: 'Thu' }),
  subscriber('S-112', { customer: 'Noor', neighborhood: 'Harbor', weekday: 'Thu' }),
  subscriber('S-113', { customer: 'Ravi', neighborhood: 'Westfield', weekday: 'Wed' }),
  subscriber('S-114', { customer: 'Greta', neighborhood: 'Northside', weekday: 'Thu' }),
  subscriber('S-115', { customer: 'Kofi', neighborhood: 'Eastgate', weekday: 'Thu', box: 'large' }),
  subscriber('S-116', { customer: 'Alma', neighborhood: 'Westfield', weekday: 'Thu' }),
  subscriber('S-117', { customer: 'Yara', neighborhood: 'Northside', weekday: 'Wed' }),
  subscriber('S-118', { customer: 'Bruno', neighborhood: 'Eastgate', weekday: 'Thu' }),
  subscriber('S-119', { customer: 'Suki', neighborhood: 'Westfield', weekday: 'Thu' }),
  subscriber('S-120', {
    customer: 'Pavel',
    neighborhood: 'Northside',
    weekday: 'Thu',
    box: 'large',
  }),
];

/** Runs two nights of the real job, and returns what they left behind. */
export function runTwoMornings() {
  const depot = openTestDepot(subscribers);

  depot.setTime(`${wednesday}T02:00:00Z`);
  depot.makeList(wednesday);
  depot.setTime(`${wednesday}T05:30:00Z`);
  depot.printLabels(wednesday);

  depot.setTime(`${thursday}T02:00:00Z`);
  depot.makeList(thursday);
  depot.setTime(`${thursday}T05:30:00Z`);
  depot.printer.paper = 3;
  depot.printLabels(thursday);
  depot.setTime(`${thursday}T05:41:00Z`);
  depot.printer.paper = Infinity;
  depot.printLabels(thursday);
  return depot;
}
