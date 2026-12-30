import { useState } from 'react';
import { browserStore, type ClearableStore } from '../storage/store.ts';
import { ListNav } from '../list-nav/ListNav.tsx';
import { LostScreen } from '../page-loading/LostScreen.tsx';
import { problemHref, problemsHref } from '../addresses/hrefs.ts';
import type { StartRun } from '../runner/useProjectRunner.ts';
import type { StartTypeChecker } from '../typecheck/useTypeErrors.ts';
import { findProblem, problems } from '../catalog/problems.ts';
import { loadSolved } from '../problem-notebook/notebook.ts';
import { ProblemPage } from './ProblemPage.tsx';
import '../practice/practice.css';

interface ProblemSectionProps {
  problemId: string;
  /** Where drafts and solved problems are kept. The browser's storage unless a test says so. */
  store?: ClearableStore;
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
  const list = { name: 'All problems', href: problemsHref };
  if (!problem) {
    return <LostScreen message={`There’s no problem called “${problemId}”.`} nearby={list} />;
  }
  return (
    <>
      <ListNav
        key={`nav-${problem.id}`}
        list={{
          ...list,
          items: problems,
          hrefOf: problemHref,
          isDone: (id) => loadSolved(store).includes(id),
          doneWord: 'Solved',
        }}
        currentId={problem.id}
      />
      <ProblemPage
        key={problem.id}
        problemId={problem.id}
        store={store}
        onSolved={onProgress}
        startRun={startRun}
        startTypeChecker={startTypeChecker}
      />
    </>
  );
}
