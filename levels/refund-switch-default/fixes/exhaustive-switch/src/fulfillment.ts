export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type FulfillmentAction = 'hold' | 'ship' | 'cancel';

/**
 * What the warehouse job should do with an order, given its payment status.
 * The status comes from the payment provider's webhook. If it ever sends a
 * status this code doesn't know, the job must stop and say so, not guess.
 */
export function fulfillmentAction(status: PaymentStatus): FulfillmentAction {
  switch (status) {
    case 'pending':
      return 'hold';
    case 'paid':
      return 'ship';
    case 'failed':
    case 'refunded':
      return 'cancel';
    default: {
      const unexpected: never = status;
      throw new Error(`Unknown payment status: ${String(unexpected)}`);
    }
  }
}
