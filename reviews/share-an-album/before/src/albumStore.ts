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
}
