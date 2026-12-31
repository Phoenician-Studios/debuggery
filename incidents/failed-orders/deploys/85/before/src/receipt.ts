import type { Order } from './orders.ts';

/** What the customer sees after ordering. */
export function receiptFor({ id, wreath }: Order): string {
  return `${wreath} wreath, order ${id}. Thank you!`;
}
