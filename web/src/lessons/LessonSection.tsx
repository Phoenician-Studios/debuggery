import { useState } from 'react';
import { browserStore, type ClearableStore } from '../storage/store.ts';
import type { LanguageId } from '../languages/languages.ts';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { learnHref } from '../addresses/hrefs.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import { findLesson } from '../catalog/lessons.ts';
import { LessonPage } from './LessonPage.tsx';
import '../practice/practice.css';

interface LessonSectionProps {
  lessonId: string;
  /** The language that the address names, if any. */
  language?: LanguageId | undefined;
  /** Where read lessons are kept. The browser's storage unless a test says so. */
  store?: ClearableStore;
  startRun?: StartRun;
}

/** The page of one lesson. */
export default function LessonSection({
  lessonId,
  language,
  store: givenStore,
  startRun,
}: LessonSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  const lesson = findLesson(lessonId);
  if (!lesson) {
    return (
      <LostScreen
        message={`There’s no lesson called “${lessonId}”.`}
        nearby={{ name: 'Learn', href: learnHref }}
      />
    );
  }
  return (
    <LessonPage
      // The languages of a lesson are one page, so changing the language doesn't open a new one.
      key={lesson.sharedText ?? lesson.id}
      lesson={lesson}
      language={language}
      store={store}
      startRun={startRun}
    />
  );
}
