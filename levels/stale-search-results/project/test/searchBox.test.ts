import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchBox, type SearchApi } from '../src/searchBox.ts';

const catalog = ['Candle', 'Cat bed', 'Cat flap', 'Copper kettle'];

/** A fake search API where shorter queries are slower, as they match more rows. */
const searchApi: SearchApi = (query) =>
  new Promise((resolve) => {
    const matches = catalog.filter((name) => name.toLowerCase().startsWith(query));
    setTimeout(() => resolve(matches.map((name) => ({ name }))), 60 / query.length);
  });

test('after typing "cat", the dropdown shows results for "cat"', async () => {
  const box = new SearchBox(searchApi);

  const typing = ['c', 'ca', 'cat'].map((query) => box.onInput(query));
  await Promise.all(typing);

  assert.deepEqual(
    box.results.map((product) => product.name),
    ['Cat bed', 'Cat flap'],
  );
});
