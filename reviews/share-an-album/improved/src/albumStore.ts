import type { DatabaseSync } from 'node:sqlite';

export interface Album {
  id: number;
  memberId: string;
  title: string;
}

export interface Photo {
  id: number;
  caption: string;
}

export interface ShareLink {
  id: number;
  albumId: number;
  photoIds: number[];
}

export class AlbumStore {
  private readonly db: DatabaseSync;

  constructor(db: DatabaseSync) {
    this.db = db;
  }

  find(id: number): Album | undefined {
    const row = this.db
      .prepare('SELECT id, member_id AS memberId, title FROM albums WHERE id = ?')
      .get(id);
    return row as Album | undefined;
  }

  photosIn(albumId: number): Photo[] {
    const rows = this.db
      .prepare('SELECT id, caption FROM photos WHERE album_id = ? ORDER BY taken_on, id')
      .all(albumId);
    return rows as unknown as Photo[];
  }

  /** The chosen photos, as long as they're in this album. */
  chosenPhotosIn(albumId: number, photoIds: number[]): Photo[] {
    const marks = photoIds.map(() => '?').join(', ');
    const rows = this.db
      .prepare(
        `SELECT id, caption FROM photos
          WHERE album_id = ? AND id IN (${marks}) ORDER BY taken_on, id`,
      )
      .all(albumId, ...photoIds);
    return rows as unknown as Photo[];
  }

  /** Returns the new link's number, which the owner needs to turn it off. */
  addLink(albumId: number, token: string, photoIds: number[]): number {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO share_links (album_id, token, photo_ids) VALUES (?, ?, ?)')
      .run(albumId, token, JSON.stringify(photoIds));
    return Number(lastInsertRowid);
  }

  findLink(token: string): ShareLink | undefined {
    const row = this.db
      .prepare('SELECT id, album_id, photo_ids FROM share_links WHERE token = ?')
      .get(token);
    if (!row) return undefined;
    return {
      id: Number(row.id),
      albumId: Number(row.album_id),
      photoIds: JSON.parse(String(row.photo_ids)) as number[],
    };
  }

  /** Says whether the album had that link. */
  removeLink(albumId: number, id: number): boolean {
    const { changes } = this.db
      .prepare('DELETE FROM share_links WHERE id = ? AND album_id = ?')
      .run(id, albumId);
    return changes > 0;
  }
}
