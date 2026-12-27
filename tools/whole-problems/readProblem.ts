import { existsSync, readFileSync } from 'node:fs';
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

/** What's only true in TypeScript. Not every Problem has something to say about that. */
const typeScriptNotes = 'languages/typescript.md';

const hasNotes = (folder: string) => existsSync(path.join(folder, typeScriptNotes));

/** The files that `readProblem` reads. */
export function problemFilesIn(folder: string): string[] {
  const files = ['problem.json', ...Object.values(textFiles)];
  return hasNotes(folder) ? [...files, typeScriptNotes] : files;
}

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
    ...(hasNotes(folder) && { typeScriptNotes: read(typeScriptNotes) }),
  };
}
