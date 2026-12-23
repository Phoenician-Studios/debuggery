import { java } from '@codemirror/lang-java';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { PostgreSQL, sql } from '@codemirror/lang-sql';
import type { LanguageSupport } from '@codemirror/language';

const supports = {
  typescript: () => javascript({ typescript: true, jsx: true }),
  java,
  python,
  sql: () => sql({ dialect: PostgreSQL }),
} satisfies Record<string, () => LanguageSupport>;

/** The languages this site can colour. */
export type CodeLanguage = keyof typeof supports;

export function languageSupport(language: CodeLanguage): LanguageSupport {
  return supports[language]();
}
