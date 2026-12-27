import type { ColoredLine } from '../code/coloredLine.ts';
import type { LanguageId } from '../languages/languages.ts';

/** A language that Problems can have a solution in, although the player can't write it here. */
export type OtherLanguage = Exclude<LanguageId, 'typescript'>;

/** Where a Problem's folder has its solution in each one. */
export const otherSolutionPaths: Record<OtherLanguage, string> = {
  java: 'java/Solution.java',
  python: 'python/solution.py',
};

export const otherLanguages = Object.keys(otherSolutionPaths) as OtherLanguage[];

/** A Problem's solution in a language that's only there to read. */
export interface OtherSolution {
  colored: readonly ColoredLine[];
  /** What's different in this language, if there's something to say. */
  notesHtml?: string;
}
