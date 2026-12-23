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
    // @probe before "stock when the order arrived": this.remaining(sku)
    if (this.remaining(sku) < 1) throw new OutOfStockError(sku);

    await this.chargeCard(customerId, priceInCents);
    this.stock.set(sku, this.remaining(sku) - 1); // @fault
    // @probe after "stock after the order": this.remaining(sku)
  }
}
