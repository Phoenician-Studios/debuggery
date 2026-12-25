import type { ColoredLine } from '../../web/src/code/coloredLine.ts';
import { colorCode } from '../../web/src/editor/colorCode.ts';
import type { CodeLanguage } from '../../web/src/editor/languages.ts';

const languages: Record<string, CodeLanguage> = {
  java: 'java',
  sql: 'sql',
  ts: 'typescript',
};

function languageOf(path: string): CodeLanguage | undefined {
  return languages[path.slice(path.lastIndexOf('.') + 1)];
}

/**
 * Colors a diff that has the whole file in it. The old and the new file are colored apart, because
 * code is only colored right with the lines it belongs to around it.
 */
export function colorDiff(path: string, lines: readonly string[]): ColoredLine[] {
  const language = languageOf(path);
  if (!language) return lines.map((line) => [[line.slice(1), '']]);
  const colorsOf = (isIn: (line: string) => boolean) =>
    colorCode(
      lines
        .filter(isIn)
        .map((line) => line.slice(1))
        .join('\n'),
      language,
    ).values();
  const now = colorsOf((line) => !line.startsWith('-'));
  const before = colorsOf((line) => !line.startsWith('+'));
  return lines.map((line) => {
    const old = line.startsWith('+') ? undefined : before.next().value;
    const current = line.startsWith('-') ? old : now.next().value;
    return current ?? [];
  });
}
