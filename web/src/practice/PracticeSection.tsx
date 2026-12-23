import { useState } from 'react';
import { browserStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import { findLesson } from '../lessons/catalog.ts';
import { LessonScreen } from '../lessons/LessonScreen.tsx';
import { LessonsScreen } from '../lessons/LessonsScreen.tsx';
import { findProblem } from '../problems/catalog.ts';
import { ProblemScreen } from '../problems/ProblemScreen.tsx';
import { ProblemsScreen } from '../problems/ProblemsScreen.tsx';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { lessonsHref, problemsHref, type PracticeRoute } from './practiceRoute.ts';
import './practice.css';

interface PracticeSectionProps {
  route: PracticeRoute;
  /** Where drafts and solved problems are kept. The browser's storage unless a test says so. */
  store?: KeyValueStore;
  /** Called once a newly solved problem is in the store. */
  onProgress?: () => void;
  startRun?: StartRun;
  startTypeChecker?: StartTypeChecker;
}

export default function PracticeSection({
  route,
  store: givenStore,
  onProgress,
  startRun,
  startTypeChecker,
}: PracticeSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());

  if (route.screen === 'problems') return <ProblemsScreen store={store} />;
  if (route.screen === 'lessons') return <LessonsScreen track={route.track} />;

  if (route.screen === 'problem') {
    const problem = findProblem(route.problemId);
    if (!problem) {
      return (
        <p className="notice">
          There’s no problem called “{route.problemId}”. <a href={problemsHref}>See all problems</a>
          .
        </p>
      );
    }
    return (
      <ProblemScreen
        key={problem.id}
        problem={problem}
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
      <p className="notice">
        There’s no lesson called “{route.lessonId}”. <a href={lessonsHref}>See all lessons</a>.
      </p>
    );
  }
  return <LessonScreen key={lesson.id} lesson={lesson} startRun={startRun} />;
}
