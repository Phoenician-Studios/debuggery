import {
  CardDeclined,
  type Charge,
  type ChargeRequest,
  type PaymentProvider,
} from '../src/paymentProvider.ts';
import type { Clock } from '../src/clock.ts';
import type { ChargeNotice } from '../src/webhooks.ts';

/** How the provider treats one request. */
export type Behavior =
  /** Charges the card and responds after this long. */
  | { respondsAfterMs: number }
  /** The connection drops before the request arrives, so nothing is charged. */
  | { loses: 'request' }
  /** The card is charged, but the connection drops before we hear about it. */
  | { loses: 'response' }
  | { declines: true };

export interface ProviderCharge extends Charge {
  customer: string;
  idempotencyKey: string;
  at: string;
}

const usualResponse: Behavior = { respondsAfterMs: 340 };
const never = new Promise<never>(() => {});

/** Stands in for the payment provider, and keeps its own list of charges. */
export class FakeProvider implements PaymentProvider {
  readonly charges: ProviderCharge[] = [];
  onCharge: (notice: ChargeNotice) => void = () => {};
  private readonly clock: Clock;
  private readonly planned = new Map<string, Behavior[]>();
  private readonly byKey = new Map<string, Promise<Charge>>();

  constructor(clock: Clock) {
    this.clock = clock;
  }

  /** Plans what happens to a customer's next requests, in order. */
  plan(customer: string, ...behaviors: Behavior[]): void {
    this.planned.set(customer, behaviors);
  }

  charge(request: ChargeRequest): Promise<Charge> {
    const behavior = this.planned.get(request.customer)?.shift() ?? usualResponse;
    if ('loses' in behavior && behavior.loses === 'request') return never;

    const charge = this.byKey.get(request.idempotencyKey) ?? this.makeCharge(request, behavior);
    this.byKey.set(request.idempotencyKey, charge);
    return 'loses' in behavior ? never : charge;
  }

  async chargesFor(orderId: string): Promise<Charge[]> {
    return this.charges.filter((charge) => charge.orderId === orderId);
  }

  private async makeCharge(request: ChargeRequest, behavior: Behavior): Promise<Charge> {
    await this.clock.sleep('respondsAfterMs' in behavior ? behavior.respondsAfterMs : 340);
    if ('declines' in behavior) throw new CardDeclined('card declined');

    const { orderId, customer, amountCents, idempotencyKey } = request;
    const charge = { id: `ch_${this.charges.length + 701}`, orderId, amountCents };
    this.charges.push({ ...charge, customer, idempotencyKey, at: this.clock.now().toISOString() });
    this.onCharge({ noticeId: `notice-${charge.id}`, chargeId: charge.id, orderId });
    return charge;
  }
}
