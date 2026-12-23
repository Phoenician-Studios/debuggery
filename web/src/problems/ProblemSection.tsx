import { useState } from 'react';
import { browserStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import { LostScreen } from '../LostScreen.tsx';
import { problemsHref } from '../practice/practiceRoute.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { findProblem } from './catalog.ts';
import { ProblemPage } from './ProblemPage.tsx';
import '../practice/practice.css';

interface ProblemSectionProps {
  problemId: string;
  /** Where drafts and solved problems are kept. The browser's storage unless a test says so. */
  store?: KeyValueStore;
  /** Called once a newly solved problem is in the store. */
  onProgress?: () => void;
  startRun?: StartRun;
  startTypeChecker?: StartTypeChecker;
}

/** The page of one Problem, with the code editor. */
export default function ProblemSection({
  problemId,
  store: givenStore,
  onProgress,
  startRun,
  startTypeChecker,
}: ProblemSectionProps) {
  const [store] = useState(() => givenStore ?? browserStore());
  const problem = findProblem(problemId);
  if (!problem) {
    return (
      <LostScreen
        message={`There’s no problem called “${problemId}”.`}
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
