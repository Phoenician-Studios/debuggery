export type ChargeCard = (customerId: string, amountInCents: number) => Promise<void>;

export class OutOfStockError extends Error {
  constructor(sku: string) {
    super(`${sku} is out of stock`);
    this.name = 'OutOfStockError';
  }
}

/** Stock for a small shop's limited runs, kept in memory by the one server that takes orders. */
export class Checkout {
  private readonly stock: Map<string, number>;
  private readonly chargeCard: ChargeCard;

  constructor(stock: Map<string, number>, chargeCard: ChargeCard) {
    this.stock = stock;
    this.chargeCard = chargeCard;
  }

  remaining(sku: string): number {
    return this.stock.get(sku) ?? 0;
  }

  /** Charges the customer and takes one item from stock. */
  async buy(customerId: string, sku: string, priceInCents: number): Promise<void> {
    if (this.remaining(sku) < 1) throw new OutOfStockError(sku);
    this.stock.set(sku, this.remaining(sku) - 1);

    try {
      await this.chargeCard(customerId, priceInCents);
    } catch (error) {
      this.stock.set(sku, this.remaining(sku) + 1);
      throw error;
    }
  }
}
