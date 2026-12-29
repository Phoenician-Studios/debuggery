import assert from 'node:assert/strict';
import { test } from 'node:test';
import { signedInVolunteer } from '../src/signIn.ts';
import { lookUpToken } from '../support/openTheater.ts';

const visit = (headers: Record<string, string>) =>
  signedInVolunteer(new Request('https://harbor-theater.example/', { headers }), lookUpToken);

test('knows who is signed in', async () => {
  assert.equal(await visit({ Authorization: 'Bearer ana' }), 'ana');
});

test('treats everybody else as a visitor', async () => {
  assert.equal(await visit({}), null);
  assert.equal(await visit({ Authorization: 'Bearer expired' }), null);
  assert.equal(
    await visit({ Authorization: 'Bearer ana|https://news.harbor-theater.example/' }),
    null,
  );
});
