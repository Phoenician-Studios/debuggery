import type { Log } from './log.ts';
import type { Basket, Order, Orders } from './orders.ts';
import { CardDeclined } from './paymentProvider.ts';
import { PaymentUnclear, type Payments } from './payments.ts';
import type { Receipts } from './receipts.ts';

export interface CheckoutDeps {
  orders: Orders;
  payments: Payments;
  receipts: Receipts;
  log: Log;
}

export class Checkout {
  private readonly deps: CheckoutDeps;

  constructor(deps: CheckoutDeps) {
    this.deps = deps;
  }

  /** Runs once each time a customer presses Pay. */
  async pay(basket: Basket): Promise<Order> {
    const { orders, payments, receipts, log } = this.deps;
    const order = orders.create(basket);
    log.info('order placed', { order: order.id, customer: order.customer });

    try {
      const charge = await payments.take(order);
      orders.markPaid(order.id, charge.id);
      log.info('order paid', { order: order.id, charge: charge.id });
      receipts.send(order);
    } catch (error) {
      if (error instanceof CardDeclined) orders.setStatus(order.id, 'declined');
      else if (error instanceof PaymentUnclear) orders.setStatus(order.id, 'checking payment');
      else throw error;
      log.warn('order not paid', { order: order.id, reason: error.message });
    }
    return orders.get(order.id);
  }
}
