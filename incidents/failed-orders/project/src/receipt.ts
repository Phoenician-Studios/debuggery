import type { Order } from './orders.ts';

/** What the customer sees after ordering. */
export function receiptFor({ id, wreath, deliverOn }: Order): string {
  const day = new Date(deliverOn).toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
  return `${wreath} wreath, order ${id}. We deliver it on ${day}.`;
}
