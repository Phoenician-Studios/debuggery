import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openLink, shareAlbum, turnOffLink } from '../src/shareLinks.ts';
import { openAlbums } from '../support/openAlbums.ts';

/** Ona shares photos of album 1. Felix has album 2. */
function share(photoIds: number[]) {
  const albums = openAlbums();
  const { body } = shareAlbum({ albumId: 1, memberId: 'ona', photoIds }, albums.store);
  const { linkId, path } = body as { linkId: number; path: string };
  const token = path.replace('/shared/', '');
  return { ...albums, linkId, token, open: () => openLink(token, albums.store) };
}

test("a member can't turn off a link to somebody else's album through an album of their own", () => {
  const { store, linkId, open } = share([11]);
  turnOffLink({ albumId: 2, linkId, memberId: 'felix' }, store);
  assert.equal(open().status, 200);
});

test("a quote in a caption can't add an attribute to the photo", () => {
  const { db, open } = share([11]);
  db.prepare('UPDATE photos SET caption = ? WHERE id = 11').run('" onload="alert(1)');
  assert.doesNotMatch(open().html, /alt=""\s+onload=/);
});

test("a member can't share somebody else's album", () => {
  const { store } = openAlbums();
  const request = { albumId: 1, memberId: 'felix', photoIds: [11] };
  assert.equal(shareAlbum(request, store).status, 404);
});

test("a photo from somebody else's album never shows up behind a link", () => {
  const { html } = share([11, 21]).open();
  assert.match(html, /The jetty at sunrise/);
  assert.doesNotMatch(html, /Before the walls came down/);
});

test('any number of chosen photos goes into the query as values', () => {
  const { store } = openAlbums();
  const ids = ['11) OR (1=1', 13] as unknown as number[];
  assert.deepEqual(
    store.chosenPhotosIn(1, ids).map(({ id }) => id),
    [13],
  );
});

test('a link has 128 random bits, and one that nobody made opens nothing', () => {
  const { store, token } = share([11]);
  assert.equal(Buffer.from(token, 'base64url').length, 16);
  assert.equal(openLink('AAAAAAAAAAAAAAAAAAAAAA', store).status, 404);
});
