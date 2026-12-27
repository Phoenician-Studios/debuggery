import { findLanguage } from '../../web/src/languages/languages.ts';
import { otherLanguages, type OtherLanguage } from '../../web/src/problems/otherSolution.ts';

/** A Problem has a solution in every language, or says why there's only one in TypeScript. */
export function languageMistakes(
  found: readonly OtherLanguage[],
  typeScriptOnly: string | undefined,
): string[] {
  const nameOf = (language: OtherLanguage) => findLanguage(language).name;
  if (typeScriptOnly !== undefined) {
    return found.map(
      (language) => `typeScriptOnly is there, and so is a solution in ${nameOf(language)}`,
    );
  }
  return otherLanguages
    .filter((language) => !found.includes(language))
    .map((language) => `there’s no solution in ${nameOf(language)}`);
}
