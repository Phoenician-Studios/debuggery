import type { Order } from './orders.ts';

/** The company that charges our customers' cards. It takes about two seconds. */
export interface Payments {
  charge(order: Order): Promise<void>;
}
