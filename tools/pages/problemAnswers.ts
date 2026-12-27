import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { conceptName } from '../../web/src/concepts/concepts.ts';
import { namesThePattern } from '../../web/src/problems/ideas.ts';
import { otherSolutionPaths } from '../../web/src/problems/otherSolution.ts';
import { notesFor } from '../whole-problems/readOtherSolution.ts';
import { readProblem } from '../whole-problems/readProblem.ts';
import type { Answers } from './answers.ts';

/** Everything in a Problem's folder that gives away how to solve it, in every language it has. */
export function problemAnswers(folder: string): Omit<Answers, 'neededWords'> {
  const problem = readProblem(folder);
  const { pattern, terms = [], concepts, hints, testHints, nearMisses } = problem;
  const otherSolutions = Object.values(otherSolutionPaths).map((file) => path.join(folder, file));
  return {
    names: [
      ...(pattern ? [pattern.name] : []),
      ...terms,
      ...concepts.filter(namesThePattern).map(conceptName),
    ],
    texts: [
      problem.approach,
      ...(pattern ? [pattern.definition] : []),
      ...hints,
      ...Object.values(testHints),
      ...nearMisses.map(({ why }) => why),
      problem.typeScriptNotes ?? '',
      ...readThoseThere(otherSolutions.map(notesFor)),
    ],
    code: [problem.solution, ...readThoseThere(otherSolutions)].join('\n'),
    given: [problem.brief, problem.starter, problem.visibleTest],
  };
}

const readThoseThere = (files: readonly string[]) =>
  files.filter((file) => existsSync(file)).map((file) => readFileSync(file, 'utf8'));
