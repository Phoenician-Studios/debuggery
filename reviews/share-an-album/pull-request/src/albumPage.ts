import type { Album, Photo } from './albumStore.ts';
import { escapeText } from './html.ts';

/** An album the way its owner sees it, with the caption under each photo. */
export function albumPage(album: Album, photos: Photo[]): string {
  const figures = photos.map(
    ({ id, caption }) =>
      `<figure><img src="/photos/${id}" alt=""><figcaption>${escapeText(caption)}</figcaption></figure>`,
  );
  return `<h1>${escapeText(album.title)}</h1>\n${figures.join('\n')}`;
}
