/** Every kind of page on the site that a player can finish. */
export type PageKind =
  'lesson' | 'topic' | 'level' | 'incident' | 'review' | 'problem' | 'lab' | 'interview';

/** Each kind of page has its own ids, so both count, as in "lesson:closures". */
export type ItemId = `${PageKind}:${string}`;
