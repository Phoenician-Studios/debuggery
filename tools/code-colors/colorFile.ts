import type { ColoredLine } from '../../web/src/code/coloredLine.ts';
import { colorCode } from '../../web/src/editor/colorCode.ts';
import type { CodeLanguage } from '../../web/src/editor/languages.ts';

const languages: Record<string, CodeLanguage> = {
  java: 'java',
  js: 'typescript',
  py: 'python',
  sql: 'sql',
  ts: 'typescript',
};

/**
 * Colors code from the file at this path, whose extension says which language it's in. Code in a
 * language the site has no colors for stays plain.
 */
export function colorFile(path: string, code: string): ColoredLine[] {
  const language = languages[path.slice(path.lastIndexOf('.') + 1)];
  return language ? colorCode(code, language) : code.split('\n').map((line) => [[line, '']]);
}
