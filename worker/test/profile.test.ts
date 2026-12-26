import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startSession } from '../src/sessions.ts';

const site = 'https://debuggery.test';

const post = (path: string, token: string, body: unknown = {}, origin = site) =>
  exports.default.fetch(
    new Request(`${site}${path}`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: `__Host-session=${token}` },
      body: JSON.stringify(body),
    }),
  );

const save = (token: string, profile: unknown) => post('/api/account/profile', token, profile);

/** The player as the site sees them in the browser that has this session. */
async function playerFor(token: string): Promise<unknown> {
  const response = await exports.default.fetch(
    new Request(`${site}/api/session`, { headers: { Cookie: `__Host-session=${token}` } }),
  );
  return (await response.json<{ player: unknown }>()).player;
}

const signInAsMira = (username = 'mira-dev') =>
  startSession(env.DB, { provider: 'github', id: 1, username }, new Date());

beforeEach(async () => {
  vi.spyOn(console, 'log').mockImplementation(() => undefined);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  await env.DB.prepare('DELETE FROM players').run();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/account/profile', () => {
  it('saves a name and an avatar for every browser the player is signed in on', async () => {
    const phone = await signInAsMira();
    const laptop = await signInAsMira();

    const response = await save(phone, { chosenName: 'Mira', avatar: 'rocket' });

    expect(response.status).toBe(204);
    for (const token of [phone, laptop]) {
      expect(await playerFor(token)).toMatchObject({
        username: 'mira-dev',
        chosenName: 'Mira',
        avatar: 'rocket',
      });
    }
  });

  it('gives players the default once the avatar they picked is gone from the set', async () => {
    const token = await signInAsMira();
    await save(token, { chosenName: 'Mira', avatar: 'rocket' });
    await env.DB.exec("UPDATE players SET avatar = 'an-old-one'");

    expect(await playerFor(token)).toMatchObject({ chosenName: 'Mira', avatar: 'planet' });
  });

  it.each([
    ['spaces at either end', '  Mira  ', 'Mira'],
    ['30 characters', 'm'.repeat(30), 'm'.repeat(30)],
    ['30 characters inside the spaces', ` ${'m'.repeat(30)} `, 'm'.repeat(30)],
    ['30 emoji', '🦊'.repeat(30), '🦊'.repeat(30)],
    ['an emoji made of several characters', 'Mira 👩🏽‍💻', 'Mira 👩🏽‍💻'],
    ['letters from another alphabet', 'Мира é 美玲', 'Мира é 美玲'],
    ['one character', 'M', 'M'],
  ])('takes a name with %s', async (_, chosenName, saved) => {
    const token = await signInAsMira();
    expect((await save(token, { chosenName, avatar: 'planet' })).status).toBe(204);
    expect(await playerFor(token)).toMatchObject({ chosenName: saved });
  });

  it.each([
    ['no characters', { chosenName: '' }],
    ['only spaces', { chosenName: '   ' }],
    ['31 characters', { chosenName: 'm'.repeat(31) }],
    ['31 emoji', { chosenName: '🦊'.repeat(31) }],
    ['a line break', { chosenName: 'Mira\nDev' }],
    ['a line separator', { chosenName: 'Mira\u2028Dev' }],
    ['a control character', { chosenName: 'Mira\u0007' }],
    ['a character that turns the text around', { chosenName: '\u202EMira' }],
    ['only a zero-width space', { chosenName: '\u200B' }],
    ['only a letter that can’t be seen', { chosenName: '\u3164' }],
    ['a name that isn’t text', { chosenName: 7 }],
    ['an avatar that isn’t in the set', { avatar: 'https://photos.example/mira.png' }],
    ['no avatar', { avatar: undefined }],
  ])('refuses %s, and keeps what was saved', async (_, bad) => {
    const token = await signInAsMira();
    await save(token, { chosenName: 'Mira', avatar: 'rocket' });

    const response = await save(token, { chosenName: 'Other', avatar: 'planet', ...bad });

    expect(response.status).toBe(400);
    expect(await playerFor(token)).toMatchObject({ chosenName: 'Mira', avatar: 'rocket' });
  });

  it('goes back to the account’s own name when the player clears theirs', async () => {
    const token = await signInAsMira();
    await save(token, { chosenName: 'Mira', avatar: 'rocket' });
    await save(token, { chosenName: null, avatar: 'rocket' });

    expect(await playerFor(token)).toMatchObject({
      username: 'mira-dev',
      chosenName: null,
      avatar: 'rocket',
    });
  });

  it('keeps both when the player signs in again, even with a new username', async () => {
    await save(await signInAsMira(), { chosenName: 'Mira', avatar: 'rocket' });

    expect(await playerFor(await signInAsMira('mira-renamed'))).toMatchObject({
      username: 'mira-renamed',
      chosenName: 'Mira',
      avatar: 'rocket',
    });
  });

  it('changes nobody else', async () => {
    const mira = await signInAsMira();
    const sam = await startSession(
      env.DB,
      { provider: 'google', id: '110169484474386276334', username: 'Sam' },
      new Date(),
    );
    await save(mira, { chosenName: 'Mira', avatar: 'rocket' });

    expect(await playerFor(sam)).toMatchObject({ chosenName: null, avatar: 'planet' });
  });

  it('deletes both with the account', async () => {
    const token = await signInAsMira();
    await save(token, { chosenName: 'Mira', avatar: 'rocket' });
    await post('/api/account/delete', token);

    expect(await playerFor(await signInAsMira())).toMatchObject({
      chosenName: null,
      avatar: 'planet',
    });
  });

  it('needs a live session, and a request from the site itself', async () => {
    const token = await signInAsMira();
    const profile = { chosenName: 'Mira', avatar: 'rocket' };

    expect((await save('from-somewhere-else', profile)).status).toBe(401);
    const planted = await post('/api/account/profile', token, profile, 'https://elsewhere.test');
    expect(planted.status).toBe(403);
    expect(await playerFor(token)).toMatchObject({ chosenName: null });
  });
});
