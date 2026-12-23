import { vanFor } from './deliveryZones.ts';
import type { Log } from './log.ts';
import type { OfficeNotes } from './officeNotes.ts';
import type { PackingList } from './packingList.ts';
import type { Subscriptions } from './subscriptions.ts';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface PackingJobDeps {
  subscriptions: Subscriptions;
  packingList: PackingList;
  officeNotes: OfficeNotes;
  log: Log;
}

/** Runs at 2 every morning and works out which boxes go on which van that day. */
export function makePackingList(day: string, deps: PackingJobDeps): void {
  const { subscriptions, packingList, officeNotes, log } = deps;
  const weekday = weekdays[new Date(day).getUTCDay()] ?? '';
  let boxes = 0;
  log.info('making packing list', { day });

  for (const { id, neighborhood, box, pausedUntil } of subscriptions.forWeekday(weekday)) {
    if (pausedUntil !== null && pausedUntil > day) {
      log.info('customer on a break', { subscription: id, until: pausedUntil });
      continue;
    }

    const van = vanFor(neighborhood);
    if (van === undefined) {
      officeNotes.add({ subscriptionId: id, day, note: `No van goes to ${neighborhood}` });
      log.warn('no van goes there', { subscription: id, neighborhood });
      throw new Error(`No van goes to ${neighborhood}`);
    }

    packingList.add({ subscriptionId: id, day, box, van });
    log.info('box added', { subscription: id, van });
    boxes += 1;
  }

  log.info('packing list ready', { day, boxes });
}
