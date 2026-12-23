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

  for (const event of events) {
    switch (event.type) {
      case 'charge':
        totals.received += event.amountCents;
        break;
      case 'refund':
        totals.refunded += event.amountCents;
        break;
      case 'failure':
        totals.failed += 1;
        break;
      default: {
        const unknownEvent: never = event;
        throw new Error(`Unknown payment event: ${JSON.stringify(unknownEvent)}`);
      }
    }
  }
  return totals;
}
