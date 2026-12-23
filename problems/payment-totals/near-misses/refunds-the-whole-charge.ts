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
  const totals: PaymentTotals = { received: 0, refunded: 0, failed: 0 };
  const charges = new Map<string, number>();
  for (const event of events) {
    if (event.type === 'charge') {
      charges.set(event.id, event.amountCents);
      totals.received += event.amountCents;
    } else if (event.type === 'refund') {
      totals.refunded += charges.get(event.chargeId) ?? 0;
    } else {
      totals.failed += 1;
    }
  }
  return totals;
}
