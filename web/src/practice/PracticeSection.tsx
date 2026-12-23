import { useState } from 'react';
import { browserStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import { findLesson } from '../lessons/catalog.ts';
import { LessonPage } from '../lessons/LessonPage.tsx';
import { LostScreen } from '../LostScreen.tsx';
import { findProblem } from '../problems/catalog.ts';
import { ProblemPage } from '../problems/ProblemPage.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { learnHref, problemsHref, type PracticeRoute } from './practiceRoute.ts';
import './practice.css';

interface PracticeSectionProps {
  route: Extract<PracticeRoute, { screen: 'problem' | 'lesson' }>;
  /** Where drafts and solved problems are kept. The browser's storage unless a test says so. */
  store?: KeyValueStore;
  /** Called once a newly solved problem is in the store. */
  onProgress?: () => void;
  startRun?: StartRun;
  startTypeChecker?: StartTypeChecker;
}

/** One Problem or one lesson: the pages with a code editor. */
export default function PracticeSection({
  route,
  store: givenStore,
  onProgress,
  startRun,
  startTypeChecker,
}: PracticeSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());

  if (route.screen === 'problem') {
    const problem = findProblem(route.problemId);
    if (!problem) {
      return (
        <LostScreen
          message={`There’s no problem called “${route.problemId}”.`}
          nearby={{ name: 'All problems', href: problemsHref }}
        />
      );
    }
    return (
      <ProblemPage
        key={problem.id}
        problemId={problem.id}
        store={store}
        onSolved={onProgress}
        startRun={startRun}
        startTypeChecker={startTypeChecker}
      />
    );
  }

  const lesson = findLesson(route.lessonId);
  if (!lesson) {
    return (
      <LostScreen
        message={`There’s no lesson called “${route.lessonId}”.`}
        nearby={{ name: 'Learn', href: learnHref }}
      />
    );
  }
  return <LessonPage key={lesson.id} lesson={lesson} store={store} startRun={startRun} />;
}
