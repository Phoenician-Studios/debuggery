import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import type { ColoredLine } from '../code/coloredLine.ts';
import { colorCode, colorWith } from '../editor/colorCode.ts';
import type { CodeLanguage } from '../editor/languages.ts';

/** Only for the build. In `languages.ts`, players would download these with the code editor. */
const pageLanguages = { html, css };

/** What the files of a web page are written in, next to its scripts. */
export type PageLanguage = keyof typeof pageLanguages;

/** Colors a file of a lesson's example. */
export function colorFile(code: string, language: CodeLanguage | PageLanguage): ColoredLine[] {
  if (language === 'html' || language === 'css') return colorWith(code, pageLanguages[language]());
  return colorCode(code, language);
}
