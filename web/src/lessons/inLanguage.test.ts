import { describe, expect, it } from 'vitest';
import { languageIds } from '../languages/languages.ts';
import { required } from '../test/required.ts';
import { findLesson, lessons } from './catalog.ts';
import { inReadersLanguage, lessonIn } from './inLanguage.ts';

const lesson = (id: string) => required(findLesson(id), id);

describe('lessonIn', () => {
  it.each([
    ['variables', 'java', 'java-variables'],
    ['java-variables', 'python', 'python-variables'],
    ['python-variables', 'typescript', 'variables'],
    ['java-variables', 'java', 'java-variables'],
  ] as const)('finds what %s is called in %s', (id, language, expected) => {
    expect(lessonIn(lesson(id), language)?.id).toBe(expected);
  });

  it('finds nothing for a lesson about one language', () => {
    expect(lessonIn(lesson('closures'), 'java')).toBeUndefined();
  });

  it('finds every lesson that shares its text in all the languages', () => {
    const sharing = lessons.filter(({ sharedText }) => sharedText);
    expect(sharing).not.toEqual([]);
    for (const each of sharing) {
      const missing = languageIds.filter((language) => !lessonIn(each, language));
      expect(missing, each.id).toEqual([]);
    }
  });
});

describe('inReadersLanguage', () => {
  it('goes to the reader’s language where a lesson has it, and keeps the others', () => {
    const lessons = [lesson('variables'), lesson('closures')];
    expect(inReadersLanguage(lessons, 'java').map(({ id }) => id)).toEqual([
      'java-variables',
      'closures',
    ]);
  });
});
