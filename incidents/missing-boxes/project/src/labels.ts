import type { Log } from './log.ts';
import type { PackingList } from './packingList.ts';

export interface LabelPrinter {
  /** Prints as many labels as it can, and says how many came out. */
  print(labels: readonly string[]): number;
}

export interface LabelsDeps {
  packingList: PackingList;
  printer: LabelPrinter;
  log: Log;
}

/** Prints a label for every box on the day's list. Run again, it prints them all again. */
export function printLabels(day: string, { packingList, printer, log }: LabelsDeps): void {
  const labels = packingList
    .forDay(day)
    .map(({ subscriptionId, van }) => `${subscriptionId}, ${van}`);
  const printed = printer.print(labels);
  if (printed < labels.length) log.warn('label printer out of paper', { day, printed });
  else log.info('labels printed', { day, printed });
}
