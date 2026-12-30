import { describe, expect, it } from 'vitest';
import { lessonsIn } from '../catalog/lessons.ts';
import { inMemoryStore } from '../storage/store.ts';
import { loadRead, markRead, readingProgress } from './readLessons.ts';

describe('marking lessons as read', () => {
  it('keeps each one once, until it’s marked as unread', () => {
    const store = inMemoryStore();
    markRead(store, 'a', true);
    markRead(store, 'b', true);
    markRead(store, 'a', true);
    expect(loadRead(store)).toEqual(['a', 'b']);
    markRead(store, 'a', false);
    expect(loadRead(store)).toEqual(['b']);
  });
});

describe('readingProgress', () => {
  const lessons = lessonsIn('java').slice(0, 3);
  const ids = lessons.map(({ id }) => id);

  it('starts at the first lesson', () => {
    expect(readingProgress(lessons, [])).toEqual({ readCount: 0, next: lessons[0] });
  });

  it('goes back to a lesson that was skipped, and ignores ones it does not know', () => {
    const read = [ids[1] ?? '', 'since-removed'];
    expect(readingProgress(lessons, read)).toEqual({ readCount: 1, next: lessons[0] });
  });

  it('has nothing next once everything is read', () => {
    expect(readingProgress(lessons, ids)).toEqual({ readCount: 3, next: undefined });
  });
});
