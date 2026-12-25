import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { parseLesson, type LessonPart } from '../../web/src/lessons/lesson.ts';
import { lessonSpecSchema } from '../../web/src/lessons/lessonSpec.ts';
import { findTrack } from '../../web/src/lessons/tracks.ts';

const request = '/lesson.md?parts';

/** Leaves out the code that runs an example but isn't on the page. */
function asShown(part: LessonPart): LessonPart {
  if (part.kind === 'project') {
    const { kind, files, output } = part;
    return { kind, files, output };
  }
  if (part.kind === 'change') {
    const { kind, diff, output } = part;
    return { kind, diff, output };
  }
  return part;
}

/**
 * Turns `lessons/<id>/lesson.md?parts` into the lesson's text and colored examples, so the
 * reader's browser downloads neither the Markdown parser nor the ones that color code.
 */
export function lessonParts(): Plugin {
  return {
    name: 'lesson-parts',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith(request)) return undefined;
      const lessonDir = id.slice(0, -request.length);
      const read = (name: string) => {
        const file = join(lessonDir, name);
        this.addWatchFile(file);
        return readFileSync(file, 'utf8');
      };
      const { track } = lessonSpecSchema.parse(JSON.parse(read('lesson.json')));
      const parts = parseLesson(read('lesson.md'), findTrack(track)).map(asShown);
      return { code: `export default ${JSON.stringify(parts)};`, moduleType: 'js' };
    },
  };
}
