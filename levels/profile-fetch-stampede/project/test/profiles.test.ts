import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ProfileCache } from '../src/profiles.ts';

test('widgets that load together share one request', async () => {
  let requests = 0;
  const cache = new ProfileCache(async (id) => {
    requests += 1;
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { id, displayName: 'Rosa Quill', avatarUrl: `/avatars/${id}.png` };
  });

  const profiles = await Promise.all([cache.get('u-17'), cache.get('u-17'), cache.get('u-17')]);

  assert.equal(requests, 1);
  assert.deepEqual(
    profiles.map((profile) => profile.displayName),
    ['Rosa Quill', 'Rosa Quill', 'Rosa Quill'],
  );
});
