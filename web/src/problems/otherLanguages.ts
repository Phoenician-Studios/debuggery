import type { LanguageId } from '../languages/languages.ts';

/** A language that Problems can have a solution in, although the player can't write it here. */
export type OtherLanguage = Exclude<LanguageId, 'typescript'>;

/** Where a Problem's folder has its solution in each one. */
export const otherSolutionPaths: Record<OtherLanguage, string> = {
  java: 'java/Solution.java',
  python: 'python/solution.py',
};

export const otherLanguages = Object.keys(otherSolutionPaths) as OtherLanguage[];
