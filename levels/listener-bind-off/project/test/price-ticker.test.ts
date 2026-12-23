import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PriceFeed } from '../src/price-feed.ts';
import { PriceTicker } from '../src/price-ticker.ts';

test('a closed ticker stops listening to the feed', () => {
  const feed = new PriceFeed();
  const ticker = new PriceTicker('KLMN', feed);

  ticker.mount();
  feed.publish('KLMN', 101.5);
  ticker.unmount();
  feed.publish('KLMN', 99.25);

  assert.equal(ticker.latestPrice, 101.5);
  assert.equal(feed.listenerCount, 0);
});
