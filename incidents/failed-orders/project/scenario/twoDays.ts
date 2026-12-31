import { openTestShop } from '../support/testShop.ts';
import { seededRandom } from './random.ts';

const hour = 3_600_000;
const firstOrderAfter = Date.parse('2026-12-14T08:00:00Z');
const lastOrderBefore = Date.parse('2026-12-15T13:00:00Z');

/** How many orders to expect in each hour of the day, starting at midnight. */
const ordersPerHour = [
  20, 10, 5, 5, 5, 15, 60, 180, 380, 560, 620, 600, 640, 560, 520, 560, 540, 600, 720, 930, 980,
  700, 340, 110,
];

/** A release starts the servers of its version, and stops those of the version before. */
const releases: [version: string, at: string][] = [
  ['84', '2026-12-11T14:20:00Z'],
  ['85', '2026-12-14T11:36:15Z'],
  ['86', '2026-12-14T15:30:00Z'],
  ['87', '2026-12-15T09:45:00Z'],
];
const firstToLogArrivals = 'shop-86';

const wreaths = ['Fir', 'Pine', 'Holly', 'Juniper', 'Eucalyptus'];

/** Runs the shop from Friday's release until Tuesday at one. The orders start on Monday morning. */
export async function runTwoDays() {
  const paymentRandom = seededRandom(20_261_218);
  const shop = openTestShop({
    start: '2026-12-11T14:20:00Z',
    nextPaymentMs: () => Math.round(900 + paymentRandom() * 2_600),
    writes: (server, message) => message !== 'order received' || server >= firstToLogArrivals,
  });
  for (const [version, at] of releases) shop.clock.at(at, () => shop.release(version));

  const random = seededRandom(20_261_216);
  let number = 20_000;
  const placeNextAfter = (last: number) => {
    const expected = ordersPerHour[new Date(last).getUTCHours()] ?? 0;
    const at = Math.round(last - (Math.log(random()) * hour) / expected);
    if (at >= lastOrderBefore) return;
    number += 1;
    const id = `W-${number}`;
    const wreath = wreaths[number % wreaths.length] ?? 'Fir';
    shop.placeOrderAt(at, { id, wreath, deliverOn: '2026-12-18' });
    shop.clock.at(at, () => placeNextAfter(at));
  };
  placeNextAfter(firstOrderAfter);
  await shop.clock.finish();
  return shop;
}
