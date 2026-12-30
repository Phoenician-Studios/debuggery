import { problemHref } from '../addresses/hrefs.ts';
import { findProblem } from '../catalog/problems.ts';
import type { BuiltPage } from '../page-loading/builtPage.ts';
import { loadProblem } from './loadProblem.ts';
import ProblemSection from './ProblemSection.tsx';

/** Gets a Problem ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltProblem(problemId: string): Promise<BuiltPage> {
  if (!findProblem(problemId)) throw new Error(`There’s no problem called ${problemId}`);
  await loadProblem(problemId);
  return {
    address: problemHref(problemId),
    render: ({ store, onProgress }) => (
      <ProblemSection problemId={problemId} store={store} onProgress={onProgress} />
    ),
  };
}
