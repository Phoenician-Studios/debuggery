import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { problemSpecSchema, type ProblemSpec } from '../../web/src/catalog/problemSpec.ts';
import type { Problem } from '../../web/src/problems/problem.ts';

/** The files beside problem.json that a player's browser needs. */
const textFiles = {
  brief: 'brief.md',
  approach: 'approach.md',
  starter: 'starter.ts',
  solution: 'solution.ts',
  visibleTest: 'visible.test.ts',
  hiddenTest: 'hidden.test.ts',
} as const;

/** The same for a Problem in SQL. */
const sqlTextFiles = {
  brief: 'brief.md',
  approach: 'approach.md',
  starter: 'starter.sql',
  solution: 'solution.sql',
  visibleTest: 'visible.test.sql',
  hiddenTest: 'hidden.test.sql',
  tables: 'tables.sql',
} as const;

/** What's only true in TypeScript. Not every Problem has something to say about that. */
const typeScriptNotes = 'languages/typescript.md';

const hasNotes = (folder: string) => existsSync(path.join(folder, typeScriptNotes));

const readSpec = (folder: string) =>
  problemSpecSchema.parse(JSON.parse(readFileSync(path.join(folder, 'problem.json'), 'utf8')));

const textFilesOf = ({ language }: ProblemSpec) => (language === 'sql' ? sqlTextFiles : textFiles);

/** The files that `readProblem` reads. */
export function problemFilesIn(folder: string): string[] {
  const files = ['problem.json', ...Object.values(textFilesOf(readSpec(folder)))];
  return hasNotes(folder) ? [...files, typeScriptNotes] : files;
}

/** Puts a Problem's folder together. Throws when a file is missing or its settings are wrong. */
export function readProblem(folder: string): Problem {
  const read = (name: string) => readFileSync(path.join(folder, name), 'utf8');
  const spec = readSpec(folder);
  const files = textFilesOf(spec);
  return {
    ...spec,
    brief: read(files.brief),
    approach: read(files.approach),
    starter: read(files.starter),
    solution: read(files.solution),
    visibleTest: read(files.visibleTest),
    hiddenTest: read(files.hiddenTest),
    ...('tables' in files && { tables: read(files.tables) }),
    ...(hasNotes(folder) && { typeScriptNotes: read(typeScriptNotes) }),
  };
}
