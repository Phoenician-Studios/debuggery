import { useEffect, useState } from 'react';
import { replaceAddress } from '../addresses/currentAddress.ts';
import { lessonHref } from '../addresses/hrefs.ts';
import type { LessonSpec } from '../catalog/lessonSpec.ts';
import { useKeepPlace } from '../contents/useKeepPlace.ts';
import { NotLoaded } from '../notLoaded.ts';
import { loadPageFile } from '../page-loading/loadPageFile.ts';
import type { LessonPart } from './lesson.ts';
import { loadLessonParts } from './loadLessonParts.ts';

/** A lesson with its text, so the two can't come from different languages. */
export interface LessonText {
  lesson: LessonSpec;
  parts: readonly LessonPart[];
}

interface LessonTextState {
  /** Undefined while the first text is on its way. */
  shown: LessonText | undefined;
  /** The lesson in another language, when that couldn't be downloaded. */
  missing: LessonSpec | undefined;
}

/**
 * The text to show for a lesson. When the reader changes the language, the last text stays until the
 * next one has arrived, and then the section they're reading stays where it is. If it doesn't
 * arrive, the address goes back to the text that's still there.
 */
export function useLessonText(lesson: LessonSpec, ready?: LessonText): LessonTextState {
  const [shown, setShown] = useState(ready);
  const [missing, setMissing] = useState<LessonSpec>();
  const [failure, setFailure] = useState<Error>();
  if (failure) throw failure;
  const shownLesson = shown?.lesson;
  const rememberPlace = useKeepPlace(shownLesson?.id);

  useEffect(() => {
    if (shownLesson === lesson) return;
    let isCurrent = true;
    const load = () => loadLessonParts(lesson);
    // A first text can reload the page to try again. With a text on the screen, that would lose the
    // reader's place and the code they've changed.
    const arriving = shownLesson ? load() : loadPageFile(`lesson.${lesson.id}`, load);
    arriving.then(
      (parts) => {
        if (!isCurrent) return;
        rememberPlace();
        setShown({ lesson, parts });
        setMissing(undefined);
      },
      (reason: unknown) => {
        if (!isCurrent) return;
        if (!shownLesson) return setFailure(new NotLoaded(reason));
        setMissing(lesson);
        replaceAddress(lessonHref(shownLesson.id));
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [lesson, shownLesson, rememberPlace]);

  return { shown, missing };
}
