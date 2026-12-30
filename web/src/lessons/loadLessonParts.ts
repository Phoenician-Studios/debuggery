import type { LessonSpec } from '../catalog/lessonSpec.ts';
import type { LessonPart } from './lesson.ts';

// tools/lessons/vitePlugin.ts answers these with the parsed lesson.
const partsOf = import.meta.glob<LessonPart[]>('../../../lessons/*/lesson.md', {
  query: '?parts',
  import: 'default',
});

/** Downloads one lesson's text. Each lesson is its own file. */
export async function loadLessonParts({ id }: LessonSpec): Promise<LessonPart[]> {
  const load = partsOf[`../../../lessons/${id}/lesson.md`];
  if (!load) throw new Error(`No text for ${id}`);
  return load();
}
