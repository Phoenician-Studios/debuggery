import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { AlbumStore } from '../src/albumStore.ts';

const migrations = new URL('../migrations/', import.meta.url);

/** Two members with an album each, in a database the way the migrations leave it. */
export function openAlbums() {
  const db = new DatabaseSync(':memory:');
  for (const file of readdirSync(migrations).sort()) {
    db.exec(readFileSync(new URL(file, migrations), 'utf8'));
  }
  db.exec(`
    INSERT INTO albums (id, member_id, title) VALUES
      (1, 'ona', 'Lake weekend'),
      (2, 'felix', 'New kitchen');
    INSERT INTO photos (id, album_id, caption, taken_on) VALUES
      (11, 1, 'The jetty at sunrise', '2026-05-02'),
      (12, 1, 'Pancakes', '2026-05-03'),
      (13, 1, 'Everyone in the boat', '2026-05-03'),
      (21, 2, 'Before the walls came down', '2026-04-11');
  `);
  return { db, store: new AlbumStore(db) };
}
