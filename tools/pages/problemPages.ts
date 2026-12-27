import { marked } from 'marked';
import { fileURLToPath } from 'node:url';
import { readProblem } from '../whole-problems/readProblem.ts';
import { neededWords } from './neededWords.ts';
import { firstParagraph } from './page.ts';
import { problemAnswers } from './problemAnswers.ts';
import type { LoadModule, SitePage } from './sitePage.ts';

/** A page for every Problem, with only what somebody may read before solving it. */
export async function problemPages(load: LoadModule): Promise<SitePage[]> {
  const { pageKindOf, problems } = await load<typeof import('../../web/src/problems/catalog.ts')>(
    '/src/problems/catalog.ts',
  );
  const { problemHref } =
    await load<typeof import('../../web/src/addresses/hrefs.ts')>('/src/addresses/hrefs.ts');

  return problems.map((problem) => {
    const { id, title } = problem;
    const folder = fileURLToPath(new URL(`../../problems/${id}`, import.meta.url));
    const address = problemHref(id);
    return {
      address,
      title: `${title} · ${pageKindOf(problem)}`,
      description: firstParagraph(marked.parse(readProblem(folder).brief, { async: false })),
      modules: ['src/problems/openBuiltProblem.tsx', `../problems/${id}/problem.json?whole`],
      answers: { ...problemAnswers(folder), neededWords: neededWords[address] ?? [] },
    };
  });
}
