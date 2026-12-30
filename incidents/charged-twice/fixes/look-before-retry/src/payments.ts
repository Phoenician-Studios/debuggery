import { paymentTimeoutMs, paymentTries, retryDelayMs } from './config.ts';
import type { Clock } from './clock.ts';
import type { Log } from './log.ts';
import type { Order } from './orders.ts';
import { CardDeclined, type Charge, type PaymentProvider } from './paymentProvider.ts';

/** We never found out whether the payment went through. */
export class PaymentUnclear extends Error {}

export interface PaymentsDeps {
  provider: PaymentProvider;
  clock: Clock;
  log: Log;
  newKey: () => string;
}

export class Payments {
  private readonly deps: PaymentsDeps;

  constructor(deps: PaymentsDeps) {
    this.deps = deps;
  }

  /** Takes the payment for an order, trying again when the provider doesn't respond. */
  async take(order: Order): Promise<Charge> {
    const { provider, clock, log, newKey } = this.deps;

    for (let attempt = 1; attempt <= paymentTries; attempt += 1) {
      if (attempt > 1) {
        const [charge] = await provider.chargesFor(order.id);
        if (charge) return charge;
      }
      log.info('charging card', { order: order.id, attempt });
      try {
        const response = provider.charge({
          orderId: order.id,
          customer: order.customer,
          amountCents: order.totalCents,
          idempotencyKey: newKey(),
        });
        return await clock.withTimeout(response, paymentTimeoutMs);
      } catch (error) {
        if (error instanceof CardDeclined) throw error;
        log.warn('no response from payment provider', { order: order.id, attempt });
      }
      if (attempt < paymentTries) await clock.sleep(retryDelayMs);
    }
    throw new PaymentUnclear(`No response about the payment for ${order.id}`);
  }
}
