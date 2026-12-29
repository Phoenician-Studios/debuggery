import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { lessonSpecSchema, type LessonSpec } from '../../web/src/catalog/lessonSpec.ts';
import type { ExampleFormat } from '../../web/src/lessons/lesson.ts';
import { findTrack } from '../../web/src/subjects/tracks.ts';
import { textInLanguage } from './textInLanguage.ts';

interface LessonSource {
  lesson: LessonSpec;
  /** Its Markdown. */
  text: string;
  /** How its examples are written. */
  format: ExampleFormat;
}

/**
 * Reads a lesson's folder. When other languages have the same lesson, the folder only has the parts
 * about its own, so this puts them into the text they share.
 */
export function readLesson(
  folder: string,
  read: (file: string) => string = (file) => readFileSync(file, 'utf8'),
): LessonSource {
  const lesson = lessonSpecSchema.parse(JSON.parse(read(join(folder, 'lesson.json'))));
  const ownText = read(join(folder, 'lesson.md'));
  const format = { ...findTrack(lesson.track), inEveryLanguage: lesson.inEveryLanguage };
  if (!lesson.sharedText) return { lesson, text: ownText, format };
  const sharedText = read(join(folder, '..', 'shared', `${lesson.sharedText}.md`));
  try {
    return { lesson, text: textInLanguage(sharedText, ownText), format };
  } catch (cause) {
    throw new Error(`lessons/${lesson.id}/lesson.md doesn’t fit the text it shares`, { cause });
  }
}
