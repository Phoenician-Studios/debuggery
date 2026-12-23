import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProfileCache, type Profile } from '../src/profiles.ts';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const profileFor = (id: string): Profile => ({ id, displayName: `Reader ${id}`, avatarUrl: `/avatars/${id}.png` });

test('a profile asked for after it loaded is not fetched again', async () => {
  let requests = 0;
  const cache = new ProfileCache(async (id) => {
    requests += 1;
    await wait(1);
    return profileFor(id);
  });

  await cache.get('u-4');
  const again = await cache.get('u-4');

  assert.equal(requests, 1);
  assert.equal(again.displayName, 'Reader u-4');
});

test('different people are fetched separately, once each', async () => {
  const requested: string[] = [];
  const cache = new ProfileCache(async (id) => {
    requested.push(id);
    await wait(2);
    return profileFor(id);
  });

  const profiles = await Promise.all(['u-1', 'u-2', 'u-1', 'u-3', 'u-2'].map((id) => cache.get(id)));

  assert.deepEqual(requested.sort(), ['u-1', 'u-2', 'u-3']);
  assert.deepEqual(
    profiles.map((profile) => profile.id),
    ['u-1', 'u-2', 'u-1', 'u-3', 'u-2'],
  );
});

test('everyone waiting on a failed request sees the failure', async () => {
  const cache = new ProfileCache(async () => {
    await wait(2);
    throw new Error('profile service unavailable');
  });

  const results = await Promise.allSettled([cache.get('u-9'), cache.get('u-9')]);

  assert.deepEqual(
    results.map((result) => result.status),
    ['rejected', 'rejected'],
  );
});

test('a failed request is tried again next time', async () => {
  let requests = 0;
  const cache = new ProfileCache(async (id) => {
    requests += 1;
    await wait(1);
    if (requests === 1) throw new Error('profile service unavailable');
    return profileFor(id);
  });

  await assert.rejects(cache.get('u-9'));
  const profile = await cache.get('u-9');

  assert.equal(profile.displayName, 'Reader u-9');
  assert.equal(requests, 2);
});
