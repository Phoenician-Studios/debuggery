import type { LabelSheet } from '../src/labels.ts';
import { openTestTeaShop } from '../support/testTeaShop.ts';

/** What was on the shelves on Monday evening. */
const counted: [tea: string, boxes: number][] = [
  ['Assam', 96],
  ['Chamomile', 40],
  ['Darjeeling', 52],
  ['Earl Grey', 120],
  ['Oolong', 37],
  ['Rooibos', 60],
  ['Sencha', 74],
];

/** Shops order in bursts, so several orders often arrive at the same moment. */
const orders: [moment: string, ...order: [tea: string, boxes: number][]][] = [
  ['2026-12-08T08:30:12Z', ['Assam', 12], ['Sencha', 10], ['Earl Grey', 20]],
  ['2026-12-08T10:15:40Z', ['Rooibos', 8], ['Chamomile', 6]],
  ['2026-12-08T14:04:55Z', ['Oolong', 16], ['Assam', 10], ['Sencha', 8]],
  ['2026-12-08T16:20:08Z', ['Earl Grey', 24], ['Darjeeling', 6]],
  ['2026-12-09T08:45:30Z', ['Rooibos', 14], ['Chamomile', 12], ['Assam', 8], ['Darjeeling', 9]],
  ['2026-12-09T11:05:17Z', ['Sencha', 26], ['Earl Grey', 30]],
  ['2026-12-09T11:40:02Z', ['Rooibos', 18], ['Oolong', 5], ['Assam', 24], ['Chamomile', 10]],
  ['2026-12-09T12:50:44Z', ['Darjeeling', 15], ['Earl Grey', 36]],
];

const firstOrder = 501;

/** When each deploy after the first stopped the worker. The new version starts a little later. */
const fewLeft = '2026-12-08T09:40:00Z';
const keepSheets = '2026-12-08T14:05:00Z';
const shorterWait = '2026-12-09T10:30:00Z';
const deployTakesMs = 5_000;

/** What the queue did before deploy 318. */
const longWaitMs = 10 * 60_000;

/** Before deploy 317 the worker didn't keep any sheets. */
class KeepsNothing extends Map<string, LabelSheet> {
  override set(): this {
    return this;
  }
}

/** Runs the shop from Tuesday morning until the call on Wednesday. */
export async function runTwoDays() {
  const shop = openTestTeaShop('2026-12-08T07:50:00Z');
  const { clock, log, queue } = shop;
  const { giveAgainAfterMs: shortWaitMs } = queue;
  queue.giveAgainAfterMs = longWaitMs;

  for (const [tea, boxes] of counted) shop.stock.count(tea, boxes);
  const startOldWorker = () => shop.startWorker({ sheets: new KeepsNothing() });
  startOldWorker();

  let next = firstOrder;
  for (const [moment, ...burst] of orders) {
    const numbered = burst.map(([tea, boxes]) => ({ id: `T-${next++}`, tea, boxes }));
    clock.at(moment, () => numbered.forEach((order) => shop.placeOrder(order)));
  }

  const deploy = (moment: string, startNew: () => void) => {
    clock.at(moment, () => {
      log.info('worker stopped', { reason: 'deploy' });
      shop.stopWorker();
    });
    clock.at(Date.parse(moment) + deployTakesMs, startNew);
  };
  deploy(fewLeft, startOldWorker);
  deploy(keepSheets, () => shop.startWorker());
  deploy(shorterWait, () => {
    queue.giveAgainAfterMs = shortWaitMs;
    shop.startWorker();
  });
  await clock.finish();
  return shop;
}
