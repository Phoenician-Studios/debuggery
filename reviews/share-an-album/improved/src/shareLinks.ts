import { randomBytes } from 'node:crypto';
import type { AlbumStore } from './albumStore.ts';
import { sharedPage } from './sharedPage.ts';

const notFound = { status: 404, body: { reason: 'not-found' } };

interface OwnerRequest {
  albumId: number;
  /** The member who's signed in. It comes from the session, not from the page. */
  memberId: string;
}

interface ShareRequest extends OwnerRequest {
  photoIds: number[];
}

interface TurnOffRequest extends OwnerRequest {
  linkId: number;
}

/** Answers POST /albums/:albumId/links. */
export function shareAlbum(request: ShareRequest, store: AlbumStore) {
  const album = findOwnAlbum(request, store);
  if (!album) return notFound;

  const token = randomBytes(16).toString('base64url');
  const linkId = store.addLink(album.id, token, request.photoIds);
  return { status: 201, body: { linkId, path: `/shared/${token}` } };
}

/** Answers DELETE /albums/:albumId/links/:linkId. */
export function turnOffLink(request: TurnOffRequest, store: AlbumStore) {
  const album = findOwnAlbum(request, store);
  if (!album) return notFound;

  return store.removeLink(album.id, request.linkId) ? { status: 204 } : notFound;
}

/** Answers GET /shared/:token. */
export function openLink(token: string, store: AlbumStore) {
  const link = store.findLink(token);
  const album = link && store.find(link.albumId);
  if (!album) return { status: 404, html: '<h1>This link is turned off</h1>' };

  const photos = store.chosenPhotosIn(album.id, link.photoIds);
  return { status: 200, html: sharedPage(album, token, photos) };
}

function findOwnAlbum({ albumId, memberId }: OwnerRequest, store: AlbumStore) {
  const album = store.find(albumId);
  return album?.memberId === memberId ? album : undefined;
}
