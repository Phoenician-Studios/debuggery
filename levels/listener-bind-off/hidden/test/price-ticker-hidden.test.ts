import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PriceFeed } from '../src/price-feed.ts';
import { PriceTicker } from '../src/price-ticker.ts';

test('closing one ticker leaves the others running', () => {
  const feed = new PriceFeed();
  const opened = new PriceTicker('KLMN', feed);
  const closed = new PriceTicker('KLMN', feed);
  const otherSymbol = new PriceTicker('OPQR', feed);
  opened.mount();
  closed.mount();
  otherSymbol.mount();

  closed.unmount();
  feed.publish('KLMN', 12);
  feed.publish('OPQR', 34);

  assert.equal(opened.latestPrice, 12);
  assert.equal(closed.latestPrice, undefined);
  assert.equal(otherSymbol.latestPrice, 34);
  assert.equal(feed.listenerCount, 2);
});

test('other code listening to the feed is not cut off', () => {
  const feed = new PriceFeed();
  const seen: number[] = [];
  feed.on((_, price) => seen.push(price));
  const ticker = new PriceTicker('KLMN', feed);

  ticker.mount();
  ticker.unmount();
  feed.publish('KLMN', 7);

  assert.deepEqual(seen, [7]);
});

test('opening and closing a panel many times does not pile up listeners', () => {
  const feed = new PriceFeed();
  const ticker = new PriceTicker('KLMN', feed);

  for (let round = 0; round < 25; round += 1) {
    ticker.mount();
    ticker.unmount();
  }
  ticker.mount();
  feed.publish('KLMN', 50);

  assert.equal(feed.listenerCount, 1);
  assert.equal(ticker.updates, 1);
});

test('a ticker only shows its own symbol', () => {
  const feed = new PriceFeed();
  const ticker = new PriceTicker('KLMN', feed);
  ticker.mount();

  feed.publish('OPQR', 3);
  feed.publish('KLMN', 4);

  assert.equal(ticker.latestPrice, 4);
  assert.equal(ticker.updates, 1);
});
