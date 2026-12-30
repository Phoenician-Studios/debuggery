import type { ProblemSpec } from '../../web/src/catalog/problemSpec.ts';
import { findLanguage } from '../../web/src/languages/languages.ts';
import { otherLanguages, type OtherLanguage } from '../../web/src/problems/otherSolution.ts';

/**
 * A Problem in TypeScript has a solution in every language, or says why there's only one. A Problem
 * in SQL has only its own.
 */
export function languageMistakes(
  { language, typeScriptOnly }: Pick<ProblemSpec, 'language' | 'typeScriptOnly'>,
  found: readonly OtherLanguage[],
): string[] {
  const nameOf = (other: OtherLanguage) => findLanguage(other).name;
  if (typeScriptOnly !== undefined) {
    return found.map(
      (other) => `typeScriptOnly is there, and so is a solution in ${nameOf(other)}`,
    );
  }
  if (language === 'sql') {
    return found.map(
      (other) => `it’s a Problem in SQL, and there’s a solution in ${nameOf(other)}`,
    );
  }
  return otherLanguages
    .filter((other) => !found.includes(other))
    .map((other) => `there’s no solution in ${nameOf(other)}`);
}
