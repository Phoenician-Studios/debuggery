import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchBox, type SearchApi, type Product } from '../src/searchBox.ts';

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Answers each query after the delay given for it. */
function apiWithDelays(delays: Record<string, number>): SearchApi {
  return (query) =>
    new Promise<Product[]>((resolve) =>
      setTimeout(() => resolve([{ name: `results for ${query}` }]), delays[query] ?? 1),
    );
}

const shown = (box: SearchBox) => box.results.map((product) => product.name);

test('deleting a letter shows results for the shorter query', async () => {
  const box = new SearchBox(apiWithDelays({ mug: 5, mu: 40 }));
  await box.onInput('mug');
  await Promise.all([box.onInput('mu')]);
  assert.deepEqual(shown(box), ['results for mu']);
});

test('a slow old answer arriving after a pause still loses to the newest query', async () => {
  const box = new SearchBox(apiWithDelays({ t: 200, te: 1, tea: 1 }));
  const first = box.onInput('t');
  await pause(60);
  const second = box.onInput('te');
  await pause(60);
  const third = box.onInput('tea');
  await Promise.all([first, second, third]);
  assert.deepEqual(shown(box), ['results for tea']);
});

test('a single search shows its results', async () => {
  const box = new SearchBox(apiWithDelays({ lamp: 3 }));
  await box.onInput('lamp');
  assert.deepEqual(shown(box), ['results for lamp']);
});
