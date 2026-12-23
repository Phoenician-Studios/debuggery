import type { PriceFeed } from './price-feed.ts';

/** A small widget on the dashboard that shows the latest price for one symbol. */
export class PriceTicker {
  latestPrice: number | undefined;
  updates = 0;
  private readonly symbol: string;
  private readonly feed: PriceFeed;
  private readonly onPrice: (symbol: string, price: number) => void;

  constructor(symbol: string, feed: PriceFeed) {
    this.symbol = symbol;
    this.feed = feed;
    this.onPrice = this.handlePrice.bind(this);
  }

  mount(): void {
    this.feed.on(this.onPrice);
  }

  unmount(): void {
    this.feed.off(this.onPrice.bind(this));
  }

  private handlePrice(symbol: string, price: number): void {
    if (symbol !== this.symbol) return;
    this.latestPrice = price;
    this.updates += 1;
  }
}
