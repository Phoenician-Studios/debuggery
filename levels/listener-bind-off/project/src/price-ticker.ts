import type { PriceFeed } from './price-feed.ts';

/** A small widget on the dashboard that shows the latest price for one symbol. */
export class PriceTicker {
  latestPrice: number | undefined;
  updates = 0;
  private readonly symbol: string;
  private readonly feed: PriceFeed;

  constructor(symbol: string, feed: PriceFeed) {
    this.symbol = symbol;
    this.feed = feed;
  }

  mount(): void {
    this.feed.on(this.handlePrice.bind(this));
  }

  unmount(): void {
    // @probe before "feed listeners before unmount": this.feed.listenerCount
    this.feed.off(this.handlePrice.bind(this)); // @fault
    // @probe after "feed listeners after unmount": this.feed.listenerCount
  }

  private handlePrice(symbol: string, price: number): void {
    if (symbol !== this.symbol) return;
    this.latestPrice = price;
    this.updates += 1;
  }
}
