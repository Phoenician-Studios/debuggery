import { marked } from 'marked';
import { fileURLToPath } from 'node:url';
import { conceptName } from '../../web/src/concepts/concepts.ts';
import { namesThePattern } from '../../web/src/problems/ideas.ts';
import type { Problem } from '../../web/src/problems/problem.ts';
import { readProblem } from '../whole-problems/readProblem.ts';
import type { Answers } from './answers.ts';
import { neededWords } from './neededWords.ts';
import { firstParagraph } from './page.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every Problem, with only what somebody may read before solving it. */
export async function problemPages(load: LoadModule): Promise<SitePage[]> {
  const { pageKind, problems } = await load<typeof import('../../web/src/problems/catalog.ts')>(
    '/src/problems/catalog.ts',
  );
  const { problemHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return problems.map(({ id, title }) => {
    const problem = readProblem(fileURLToPath(new URL(`../../problems/${id}`, import.meta.url)));
    const address = problemHref(id);
    return {
      address,
      title: `${title} · ${pageKind}`,
      description: firstParagraph(marked.parse(problem.brief, { async: false })),
      modules: ['src/problems/openBuiltProblem.tsx', `../problems/${id}/problem.json?whole`],
      answers: { ...answersTo(problem), neededWords: neededWords[address] ?? [] },
    };
  });
}

function answersTo(problem: Problem): Omit<Answers, 'neededWords'> {
  const { pattern, terms = [], concepts, hints, testHints, nearMisses } = problem;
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
    ],
    code: problem.solution,
    given: [problem.brief, problem.starter, problem.visibleTest],
  };
}
