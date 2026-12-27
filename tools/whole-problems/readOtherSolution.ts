import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import type { OtherSolution } from '../../web/src/problems/otherSolution.ts';
import { colorFile } from '../code-colors/colorFile.ts';

/** The notes about a solution in one language, which it doesn't have to have. */
export const notesBeside = (file: string) => path.join(path.dirname(file), 'notes.md');

/** Reads a solution in Java or Python, with its notes. */
export function readOtherSolution(file: string): OtherSolution {
  const notes = notesBeside(file);
  return {
    colored: colorFile(file, readFileSync(file, 'utf8').trimEnd()),
    ...(existsSync(notes) && {
      notesHtml: marked.parse(readFileSync(notes, 'utf8'), { async: false }),
    }),
  };
}
