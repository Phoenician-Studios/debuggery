import type { Problem } from './problem.ts';

/** Each one holds a Problem's whole folder. `tools/whole-problems` builds and checks them. */
const wholeProblems = import.meta.glob<Problem>('../../../problems/*/problem.json', {
  query: '?whole',
  import: 'default',
});
const loaded = new Map<string, Problem>();

/** Downloads one Problem. Each one is its own file, so the list doesn't wait for them. */
export async function loadProblem(problemId: string): Promise<Problem> {
  const load = wholeProblems[`../../../problems/${problemId}/problem.json`];
  if (!load) throw new Error(`No files for ${problemId}`);
  const problem = loaded.get(problemId) ?? (await load());
  loaded.set(problemId, problem);
  return problem;
}

/** The Problem if it's already here, so one seen before opens without a pause. */
export function loadedProblem(problemId: string): Problem | undefined {
  return loaded.get(problemId);
}
