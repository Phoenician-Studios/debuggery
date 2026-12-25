import { Linter } from 'eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const linter = new Linter();

const config = tseslint.config({
  files: ['**/*.tsx', '**/*.ts'],
  languageOptions: { parser: tseslint.parser },
  plugins: { 'react-hooks': reactHooks },
  rules: reactHooks.configs.recommended.rules,
}) as Linter.Config[];

/** The rules of React that a file breaks, one line each. A lesson shouldn't teach what they forbid. */
export async function brokenRulesOfReact(path: string, code: string): Promise<string[]> {
  return linter
    .verify(code, config, { filename: path })
    .map(({ line, ruleId, message }) => `${path}:${line} ${ruleId}: ${message.split('\n')[0]}`);
}
