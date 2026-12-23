import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createLoader } from './solution.ts';

/** A server that knows three people and remembers what it was asked. */
function server() {
  const people = new Map([
    ['a1', 'Ana'],
    ['b2', 'Bo'],
    ['c3', ''],
  ]);
  const requests: string[][] = [];
  const fetchMany = async (ids: readonly string[]) => {
    requests.push([...ids]);
    return new Map([...people].filter(([id]) => ids.includes(id)));
  };
  return { fetchMany, requests };
}

test('asks for each id once, and answers everyone who wanted it', async () => {
  const { fetchMany, requests } = server();
  const load = createLoader(fetchMany);
  assert.deepEqual(await Promise.all([load('a1'), load('a1'), load('b2')]), ['Ana', 'Ana', 'Bo']);
  assert.deepEqual(requests, [['a1', 'b2']]);
});

test('a lookup after the request has gone starts a new one', async () => {
  const { fetchMany, requests } = server();
  const load = createLoader(fetchMany);
  await load('a1');
  assert.equal(await load('b2'), 'Bo');
  await load('a1');
  assert.deepEqual(requests, [['a1'], ['b2'], ['a1']]);
});

test('only the lookup for a missing person fails', async () => {
  const load = createLoader(server().fetchMany);
  const [ana, nobody] = await Promise.allSettled([load('a1'), load('z9')]);
  assert.deepEqual(ana, { status: 'fulfilled', value: 'Ana' });
  assert.equal(nobody.status, 'rejected');
});

test('an empty answer is still an answer', async () => {
  const load = createLoader(server().fetchMany);
  assert.equal(await load('c3'), '');
});

test('when the request fails, every lookup waiting for it fails', async () => {
  let isDown = true;
  const { fetchMany } = server();
  const load = createLoader(async (ids) => {
    if (isDown) throw new Error('Server is down');
    return fetchMany(ids);
  });
  const results = await Promise.allSettled([load('a1'), load('b2')]);
  assert.deepEqual(
    results.map(({ status }) => status),
    ['rejected', 'rejected'],
  );
  isDown = false;
  assert.equal(await load('a1'), 'Ana');
});
