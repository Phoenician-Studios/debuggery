import { moduleOf, type Manifest } from './manifest.ts';
import { firstParagraph } from './page.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every lesson. */
export async function lessonPages(load: LoadModule, manifest: Manifest): Promise<SitePage[]> {
  const { lessons } =
    await load<typeof import('../../web/src/catalog/lessons.ts')>('/src/catalog/lessons.ts');
  const { loadLessonParts } = await load<typeof import('../../web/src/lessons/loadLessonParts.ts')>(
    '/src/lessons/loadLessonParts.ts',
  );
  const { experimentsIn } =
    await load<typeof import('../../web/src/lessons/lesson.ts')>('/src/lessons/lesson.ts');
  const { findTrack } =
    await load<typeof import('../../web/src/subjects/tracks.ts')>('/src/subjects/tracks.ts');
  const { lessonHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return Promise.all(
    lessons.map(async (lesson) => {
      const parts = await loadLessonParts(lesson);
      const [opening] = parts;
      if (opening?.kind !== 'prose') throw new Error(`${lesson.id} has to open with text`);
      const definition = firstParagraph(opening.html);
      return {
        address: lessonHref(lesson.id),
        title: `${lesson.title} · ${findTrack(lesson.track).name}`,
        // Languages can share the definition, and then the summary says what this page is about.
        description: lesson.sharedText ? `${lesson.summary} ${definition}` : definition,
        modules: [
          'src/lessons/openBuiltLesson.tsx',
          `../lessons/${lesson.id}/lesson.md?parts`,
          ...experimentsIn(parts).map((name) => moduleOf(manifest, `src/experiments/${name}`)),
        ],
      };
    }),
  );
}
