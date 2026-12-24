import assert from 'node:assert/strict';
import { test } from 'node:test';
import { syncStock } from '../src/stockSync.ts';

test("a failed sync doesn't write the partner's token to the log", async () => {
  const logged: string[] = [];

  await syncStock(
    { name: 'Alder Tools', url: 'https://alder.example/stock', token: 'made-up-7731' },
    {
      send: () => Promise.resolve({ status: 503 }),
      logError: (message, details) => logged.push(`${message} ${JSON.stringify(details)}`),
    },
  );

  assert.equal(logged.length, 1);
  assert.doesNotMatch(logged.join('\n'), /made-up-7731/);
});
