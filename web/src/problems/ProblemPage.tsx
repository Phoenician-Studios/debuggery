import { Loading } from '../Loading.tsx';
import { loadPageFile } from '../page-loading/loadPageFile.ts';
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
  if (!problem) return <Loading shape="workspace" />;
  return <ProblemScreen problem={problem} {...rest} />;
}
