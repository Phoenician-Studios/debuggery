export type PaymentEvent =
  | { type: 'charge'; id: string; amountCents: number }
  | { type: 'refund'; chargeId: string; amountCents: number }
  | { type: 'failure'; id: string; amountCents: number; reason: string };

export interface PaymentTotals {
  received: number;
  refunded: number;
  failed: number;
}

export function totalPayments(events: readonly PaymentEvent[]): PaymentTotals {
  return {
    received: events.reduce((sum, event) => sum + event.amountCents, 0),
    refunded: events
      .filter((event) => event.type === 'refund')
      .reduce((sum, event) => sum + event.amountCents, 0),
    failed: events.filter((event) => event.type === 'failure').length,
  };
}
