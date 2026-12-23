import { problems } from '../problems/catalog.ts';
import { loadProblem } from '../problems/loadProblem.ts';

/** Every Problem in full. Loading them here also means a Problem opens without waiting. */
export const wholeProblems = await Promise.all(problems.map(({ id }) => loadProblem(id)));
