import type { DatabaseSync } from 'node:sqlite';
import { Checkout } from './checkout.ts';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';
import { Orders } from './orders.ts';
import type { PaymentProvider } from './paymentProvider.ts';
import { Payments } from './payments.ts';
import { Receipts } from './receipts.ts';
import { Webhooks } from './webhooks.ts';

export interface ShopDeps {
  db: DatabaseSync;
  provider: PaymentProvider;
  clock: Clock;
  log: Log;
  newKey: () => string;
}

/** Puts the shop together. */
export function openShop({ db, provider, clock, log, newKey }: ShopDeps) {
  const orders = new Orders(db);
  const receipts = new Receipts({ db, clock, log });
  const payments = new Payments({ provider, clock, log, newKey });
  return {
    orders,
    checkout: new Checkout({ orders, payments, receipts, log }),
    webhooks: new Webhooks({ orders, log }),
  };
}
