import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';
import type { OtherSolution } from '../../web/src/problems/otherSolution.ts';
import { colorFile } from '../code-colors/colorFile.ts';

/** The notes that belong to a solution, such as java/Solution.java. It doesn't have to have any. */
export function notesFor(file: string): string {
  const languageFolder = path.dirname(file);
  const name = `${path.basename(languageFolder)}.md`;
  return path.join(path.dirname(languageFolder), 'languages', name);
}

/** Reads a solution in Java or Python, with its notes. */
export function readOtherSolution(file: string): OtherSolution {
  const notes = notesFor(file);
  return {
    colored: colorFile(file, readFileSync(file, 'utf8').trimEnd()),
    ...(existsSync(notes) && {
      notesHtml: marked.parse(readFileSync(notes, 'utf8'), { async: false }),
    }),
  };
}
