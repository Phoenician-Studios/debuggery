import type { Plugin } from 'vite';
import { readQuestions } from './readQuestions.ts';

const moduleId = 'virtual:interview-questions';
const resolvedId = `\0${moduleId}`;

/** Gives Interview practice every "Explain it" question without the lessons around them. */
export function interviewQuestions(repoRoot: string): Plugin {
  return {
    name: 'interview-questions',
    resolveId: (id) => (id === moduleId ? resolvedId : undefined),
    load(id) {
      if (id !== resolvedId) return undefined;
      return `export default ${JSON.stringify(readQuestions(repoRoot))};`;
    },
  };
}
