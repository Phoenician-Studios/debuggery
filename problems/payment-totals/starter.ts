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
  throw new Error('Not written yet');
}
