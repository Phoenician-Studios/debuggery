/** The parts of the payment provider's API that the shop uses. */
export interface PaymentProvider {
  /**
   * Charges the customer's card.
   *
   * The provider remembers each idempotency key for 24 hours. Requests with the same key
   * count as one charge, and they all get that charge's response.
   */
  charge(request: ChargeRequest): Promise<Charge>;

  /** The charges that have gone through for an order so far. */
  chargesFor(orderId: string): Promise<Charge[]>;
}

export interface ChargeRequest {
  orderId: string;
  customer: string;
  amountCents: number;
  idempotencyKey: string;
}

export interface Charge {
  id: string;
  orderId: string;
  amountCents: number;
}

export class CardDeclined extends Error {}
