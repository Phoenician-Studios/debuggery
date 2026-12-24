import assert from 'node:assert/strict';
import { test } from 'node:test';
import { redact } from '../src/redact.ts';
import { syncStock, type Partner } from '../src/stockSync.ts';

async function failedSync(partner: Partner): Promise<string> {
  let logged = '';
  await syncStock(partner, {
    send: () => Promise.resolve({ status: 500 }),
    logError: (message, details) => {
      logged += `${message} ${JSON.stringify(details)}`;
    },
  });
  return logged;
}

test("a partner with a header of its own doesn't get its token logged either", async () => {
  const logged = await failedSync({
    name: 'Fern Supply',
    url: 'https://fern.example/stock',
    token: 'made-up-4408',
    tokenHeader: 'X-API-Key',
  });
  assert.doesNotMatch(logged, /made-up-4408/);
});

test('a name is secret in small letters, in capitals and in between', () => {
  assert.deepEqual(redact({ authorization: 'a', AUTHORIZATION: 'b', Password: 'c' }), {
    authorization: '[hidden]',
    AUTHORIZATION: '[hidden]',
    Password: '[hidden]',
  });
});

test('the log still says what somebody needs to find the problem', async () => {
  const logged = await failedSync({
    name: 'Alder Tools',
    url: 'https://alder.example/stock',
    token: 'made-up-7731',
  });
  for (const useful of ['Alder Tools', 'https://alder.example/stock', '500', 'application/json']) {
    assert.ok(logged.includes(useful), `${useful} is missing from the log`);
  }
});
