export type PriceListener = (symbol: string, price: number) => void;

/** Pushes live prices to whoever is listening. */
export class PriceFeed {
  private readonly listeners = new Set<PriceListener>();

  on(listener: PriceListener): void {
    this.listeners.add(listener);
  }

  off(listener: PriceListener): void {
    this.listeners.delete(listener);
  }

  removeAllListeners(): void {
    this.listeners.clear();
  }

  get listenerCount(): number {
    return this.listeners.size;
  }

  publish(symbol: string, price: number): void {
    for (const listener of this.listeners) listener(symbol, price);
  }
}
