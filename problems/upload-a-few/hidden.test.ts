import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mapWithLimit } from './solution.ts';

/** Lets everything that's ready to continue do so. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

/** Uploads that finish only when the test says so. */
function uploads() {
  const started: string[] = [];
  const open = new Map<string, { finish: () => void; fail: () => void }>();
  const work = (photo: string) =>
    new Promise<string>((resolve, reject) => {
      started.push(photo);
      open.set(photo, {
        finish: () => resolve(`/${photo}`),
        fail: () => reject(new Error(`${photo} was refused`)),
      });
    });
  return { work, started, upload: (photo: string) => open.get(photo) };
}

/** Plays the steps while the uploads run. If the uploads fail first, so does the test. */
const during = (uploading: Promise<unknown>, steps: () => Promise<void>) =>
  Promise.race([uploading, steps()]);

test('never runs more than the limit at once', async () => {
  const { work, started } = uploads();
  await during(mapWithLimit(['a', 'b', 'c', 'd'], 2, work), async () => {
    await settle();
    assert.deepEqual(started, ['a', 'b']);
  });
});

test('starts the next one as soon as any finishes', async () => {
  const { work, started, upload } = uploads();
  await during(mapWithLimit(['slow', 'b', 'c', 'd'], 2, work), async () => {
    await settle();
    upload('b')?.finish();
    await settle();
    upload('c')?.finish();
    await settle();
    assert.deepEqual(started, ['slow', 'b', 'c', 'd']);
  });
});

test('results follow the order of the items, not the order they finish in', async () => {
  const { work, upload } = uploads();
  const links = mapWithLimit(['a', 'b'], 2, work);
  await during(links, async () => {
    await settle();
    upload('b')?.finish();
    await settle();
    upload('a')?.finish();
  });
  assert.deepEqual(await links, ['/a', '/b']);
});

test('after a failure, nothing new starts', async () => {
  const { work, started, upload } = uploads();
  const failure = assert.rejects(mapWithLimit(['a', 'b', 'c', 'd'], 2, work), /a was refused/);
  await during(failure, async () => {
    await settle();
    upload('a')?.fail();
  });
  await failure;
  upload('b')?.finish();
  await settle();
  assert.deepEqual(started, ['a', 'b']);
});

test('a limit larger than the list is fine', async () => {
  assert.deepEqual(await mapWithLimit([1, 2], 10, async (n) => n * 2), [2, 4]);
});
