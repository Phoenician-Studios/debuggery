import type { Log } from './log.ts';
import type { Orders } from './orders.ts';

/** What the provider sends us each time a charge goes through. */
export interface ChargeNotice {
  noticeId: string;
  chargeId: string;
  orderId: string;
}

export interface WebhooksDeps {
  orders: Orders;
  log: Log;
}

export class Webhooks {
  private readonly handled = new Set<string>();
  private readonly deps: WebhooksDeps;

  constructor(deps: WebhooksDeps) {
    this.deps = deps;
  }

  receive({ noticeId, chargeId, orderId }: ChargeNotice): void {
    const { orders, log } = this.deps;
    const fields = { order: orderId, charge: chargeId };

    // The provider sends some notices more than once.
    if (this.handled.has(noticeId)) {
      log.info('notice already handled', fields);
      return;
    }
    this.handled.add(noticeId);

    if (orders.get(orderId).status === 'paid') {
      log.info('order already paid, notice ignored', fields);
      return;
    }
    orders.markPaid(orderId, chargeId);
    log.info('order paid by notice', fields);
  }
}
