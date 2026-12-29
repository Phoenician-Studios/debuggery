import type { Basket } from '../src/orders.ts';
import type { Behavior } from '../support/fakeProvider.ts';
import { openTestShop } from '../support/testShop.ts';

/** One press of the Pay button, and how the payment provider treats each try. */
interface Purchase extends Basket {
  secondsAfterStart: number;
  provider: Behavior[];
}

const respondsAfter = (respondsAfterMs: number): Behavior => ({ respondsAfterMs });

const purchases: Purchase[] = [
  {
    secondsAfterStart: 12,
    customer: 'Ines',
    item: 'Boston fern',
    totalCents: 2400,
    provider: [respondsAfter(310)],
  },
  {
    secondsAfterStart: 95,
    customer: 'Tomas',
    item: 'Snake plant',
    totalCents: 3100,
    provider: [respondsAfter(420)],
  },
  {
    secondsAfterStart: 171,
    customer: 'Adaeze',
    item: 'Terracotta pot',
    totalCents: 1250,
    provider: [{ declines: true }],
  },
  {
    secondsAfterStart: 208,
    customer: 'Adaeze',
    item: 'Terracotta pot',
    totalCents: 1250,
    provider: [respondsAfter(380)],
  },
  {
    secondsAfterStart: 260,
    customer: 'Jonah',
    item: 'Peace lily',
    totalCents: 1900,
    provider: [{ loses: 'request' }, respondsAfter(450)],
  },
  {
    secondsAfterStart: 402,
    customer: 'Mei',
    item: 'Monstera',
    totalCents: 4600,
    provider: [respondsAfter(1720)],
  },
  {
    secondsAfterStart: 451,
    customer: 'Priya',
    item: 'Fiddle-leaf fig',
    totalCents: 6200,
    provider: [respondsAfter(2640), respondsAfter(790)],
  },
  {
    secondsAfterStart: 498,
    customer: 'Oskar',
    item: 'Watering can',
    totalCents: 2800,
    provider: [respondsAfter(1890)],
  },
  {
    secondsAfterStart: 533,
    customer: 'Lucia',
    item: 'Olive tree',
    totalCents: 8900,
    provider: [respondsAfter(3120), respondsAfter(1480)],
  },
  {
    secondsAfterStart: 590,
    customer: 'Sam',
    item: 'Seed tray',
    totalCents: 900,
    provider: [respondsAfter(1130)],
  },
  {
    secondsAfterStart: 655,
    customer: 'Sam',
    item: 'Seed tray',
    totalCents: 900,
    provider: [respondsAfter(980)],
  },
  {
    secondsAfterStart: 702,
    customer: 'Femi',
    item: 'Bird of paradise',
    totalCents: 7400,
    provider: [respondsAfter(2210), respondsAfter(1650)],
  },
  {
    secondsAfterStart: 811,
    customer: 'Hana',
    item: 'Aloe vera',
    totalCents: 1500,
    provider: [respondsAfter(640)],
  },
  {
    secondsAfterStart: 905,
    customer: 'Noor',
    item: 'String of pearls',
    totalCents: 2100,
    provider: [respondsAfter(370)],
  },
];

/** The provider sends these customers' notices twice, which it's allowed to do. */
const repeatedNoticesFor = ['Tomas', 'Mei', 'Hana'];

/** Runs the evening through the real shop, and returns what it left behind. */
export async function runEvening() {
  const { checkout, webhooks, clock, provider, db, orders, lines } = openTestShop();
  provider.onCharge = (notice) => {
    webhooks.receive(notice);
    if (repeatedNoticesFor.includes(orders.get(notice.orderId).customer)) {
      void clock.sleep(5_000).then(() => webhooks.receive(notice));
    }
  };

  for (const { secondsAfterStart, provider: behaviors, ...basket } of purchases) {
    void clock.sleep(secondsAfterStart * 1_000).then(() => {
      provider.plan(basket.customer, ...behaviors);
      return checkout.pay(basket);
    });
  }
  await clock.finish();
  return { lines, db, charges: provider.charges };
}
