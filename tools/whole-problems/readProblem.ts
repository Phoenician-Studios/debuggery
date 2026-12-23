import { readFileSync } from 'node:fs';
import path from 'node:path';
import { problemSpecSchema, type Problem } from '../../web/src/problems/problem.ts';

/** The files beside problem.json that a player's browser needs. */
const textFiles = {
  brief: 'brief.md',
  approach: 'approach.md',
  starter: 'starter.ts',
  solution: 'solution.ts',
  visibleTest: 'visible.test.ts',
  hiddenTest: 'hidden.test.ts',
} as const;

export const problemFiles = ['problem.json', ...Object.values(textFiles)];

/** Puts a Problem's folder together. Throws when a file is missing or its settings are wrong. */
export function readProblem(folder: string): Problem {
  const read = (name: string) => readFileSync(path.join(folder, name), 'utf8');
  return {
    ...problemSpecSchema.parse(JSON.parse(read('problem.json'))),
    brief: read(textFiles.brief),
    approach: read(textFiles.approach),
    starter: read(textFiles.starter),
    solution: read(textFiles.solution),
    visibleTest: read(textFiles.visibleTest),
    hiddenTest: read(textFiles.hiddenTest),
  };
}
