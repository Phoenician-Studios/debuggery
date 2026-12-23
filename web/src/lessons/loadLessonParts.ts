import { loadPageFile } from '../loadPageFile.ts';
import { parseLesson, type LessonPart } from './lesson.ts';
import type { LessonSpec } from './lessonSpec.ts';
import { findTrack } from './tracks.ts';

const texts = import.meta.glob<string>('../../../lessons/*/lesson.md', {
  query: '?raw',
  import: 'default',
});

/** Downloads one lesson's text. Each lesson is its own file. */
export async function loadLessonParts({ id, track }: LessonSpec): Promise<LessonPart[]> {
  const load = texts[`../../../lessons/${id}/lesson.md`];
  if (!load) throw new Error(`No text for ${id}`);
  return parseLesson(await loadPageFile(`lesson.${id}`, load), findTrack(track).codeBlock);
}
