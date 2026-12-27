import {
  otherLanguages,
  otherSolutionPaths,
  type OtherLanguage,
  type OtherSolution,
} from './otherSolution.ts';

/** Each one is a file of its own. `tools/whole-problems` colors the code and adds the notes. */
const solutions = import.meta.glob<OtherSolution>(
  ['../../../problems/*/java/Solution.java', '../../../problems/*/python/solution.py'],
  { query: '?solution', import: 'default' },
);

const loaderOf = (problemId: string, language: OtherLanguage) =>
  solutions[`../../../problems/${problemId}/${otherSolutionPaths[language]}`];

/** Whether a Problem can be read in Java and Python too. A test makes sure it's both or neither. */
export function hasOtherSolutions(problemId: string): boolean {
  return otherLanguages.some((language) => loaderOf(problemId, language));
}

export type LoadOtherSolution = typeof loadOtherSolution;

/** Downloads a Problem's solution in one language. */
export async function loadOtherSolution(
  problemId: string,
  language: OtherLanguage,
): Promise<OtherSolution> {
  const load = loaderOf(problemId, language);
  if (!load) throw new Error(`No ${language} solution to ${problemId}`);
  return load();
}
