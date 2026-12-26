import type { Album, Photo } from './albumStore.ts';
import { escapeAttribute, escapeText } from './html.ts';

/** What people see when they open a link: a wall of photos, without the captions under them. */
export function sharedPage(album: Album, token: string, photos: Photo[]): string {
  const images = photos.map(
    ({ id, caption }) =>
      `<img src="/shared/${token}/photos/${id}" alt="${escapeAttribute(caption)}">`,
  );
  return `<h1>${escapeText(album.title)}</h1>\n${images.join('\n')}`;
}
