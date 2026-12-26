CREATE TABLE share_links (
  id INTEGER PRIMARY KEY,
  album_id INTEGER NOT NULL REFERENCES albums (id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  -- A JSON list of the chosen photos, such as [11, 13].
  photo_ids TEXT NOT NULL
);
