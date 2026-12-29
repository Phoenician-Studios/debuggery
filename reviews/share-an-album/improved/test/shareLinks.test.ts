import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openLink, shareAlbum, turnOffLink } from '../src/shareLinks.ts';
import { openAlbums } from '../support/openAlbums.ts';

/** Ona shares two of the three photos in an album. */
function shareTwoPhotos() {
  const { store } = openAlbums();
  const { body } = shareAlbum({ albumId: 1, memberId: 'ona', photoIds: [11, 13] }, store);
  const { linkId, path } = body as { linkId: number; path: string };
  return { store, linkId, token: path.replace('/shared/', '') };
}

test('shows the chosen photos and no others', () => {
  const { store, token } = shareTwoPhotos();
  const { status, html } = openLink(token, store);
  assert.equal(status, 200);
  assert.match(html, /alt="The jetty at sunrise"/);
  assert.match(html, /alt="Everyone in the boat"/);
  assert.doesNotMatch(html, /Pancakes/);
});

test('makes a different link every time', () => {
  assert.notEqual(shareTwoPhotos().token, shareTwoPhotos().token);
});

test('shows a tag in a caption as text', () => {
  const { db, store } = openAlbums();
  db.exec("UPDATE photos SET caption = '<script>alert(1)</script>' WHERE id = 11");
  store.addLink(1, 'a-token', [11]);
  assert.match(openLink('a-token', store).html, /alt="&lt;script&gt;alert/);
});

test('stops working once the link is turned off', () => {
  const { store, linkId, token } = shareTwoPhotos();
  assert.equal(turnOffLink({ albumId: 1, linkId, memberId: 'ona' }, store).status, 204);
  assert.equal(openLink(token, store).status, 404);
});

test('keeps a quote in a caption inside the description of the photo', () => {
  const { db, store } = openAlbums();
  db.exec(`UPDATE photos SET caption = 'The "good" boat' WHERE id = 13`);
  store.addLink(1, 'a-token', [13]);
  assert.match(openLink('a-token', store).html, /alt="The &quot;good&quot; boat"/);
});

test("doesn't let anyone else share an album or turn off its links", () => {
  const { store, linkId, token } = shareTwoPhotos();
  const asFelix = { albumId: 1, memberId: 'felix' };
  assert.equal(shareAlbum({ ...asFelix, photoIds: [11] }, store).status, 404);
  assert.equal(turnOffLink({ ...asFelix, linkId }, store).status, 404);
  assert.equal(turnOffLink({ ...asFelix, albumId: 2, linkId }, store).status, 404);
  assert.equal(openLink(token, store).status, 200);
});
