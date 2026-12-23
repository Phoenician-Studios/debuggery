import { loadPageFile } from '../loadPageFile.ts';
import { useLoaded } from '../useLoaded.ts';
import { loadedProblem, loadProblem } from './loadProblem.ts';
import { ProblemScreen, type ProblemScreenProps } from './ProblemScreen.tsx';

type ProblemPageProps = Omit<ProblemScreenProps, 'problem'> & { problemId: string };

/** Opens a Problem once its files have arrived. */
export function ProblemPage({ problemId, ...rest }: ProblemPageProps) {
  const problem = useLoaded(
    () => loadPageFile(`problem.${problemId}`, () => loadProblem(problemId)),
    loadedProblem(problemId),
  );
  if (!problem) return <p className="notice">Loading…</p>;
  return <ProblemScreen problem={problem} {...rest} />;
}
