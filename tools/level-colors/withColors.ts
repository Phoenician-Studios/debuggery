import { colorCode } from '../../web/src/editor/colorCode.ts';
import type { CodeLanguage } from '../../web/src/editor/languages.ts';
import type { Recording } from '../../web/src/levels/recording.ts';

const grammars = {
  java: 'java',
  javascript: 'typescript',
  typescript: 'typescript',
  python: 'python',
} satisfies Record<Recording['language'], CodeLanguage>;

/** Adds colors to a Recording's files and Fix options. Only the grammar decides them. */
export function withColors(recording: Recording): Recording {
  const grammar = grammars[recording.language];
  return {
    ...recording,
    files: recording.files.map((file) => ({
      ...file,
      colored: colorCode(file.lines.join('\n'), grammar),
    })),
    fixes: recording.fixes.map((fix) => ({ ...fix, colored: colorCode(fix.snippet, grammar) })),
  };
}
