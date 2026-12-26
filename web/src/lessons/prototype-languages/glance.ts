import type { LanguageId } from '../../dsa/languages.ts';
import type { LessonId } from './content.ts';

interface GlanceRow {
  about: string;
  /** Text between backticks is code. */
  answers: Record<LanguageId, string>;
}

/** Each lesson's differences, a line each. */
export const glance: Record<LessonId, readonly GlanceRow[]> = {
  variables: [
    {
      about: 'Create one',
      answers: { typescript: '`let seats = 40`', java: '`int seats = 40`', python: '`seats = 40`' },
    },
    {
      about: 'Prevent reassignment',
      answers: { typescript: '`const`', java: '`final`', python: 'Only by convention: `SEATS`' },
    },
    {
      about: 'Types are checked',
      answers: {
        typescript: 'Before the code runs, then removed',
        java: 'When it compiles',
        python: 'While it runs',
      },
    },
    { about: '7 / 2', answers: { typescript: '`3.5`', java: '`3`', python: '`3.5`' } },
    {
      about: 'Very large whole numbers',
      answers: { typescript: 'Lose precision', java: 'Overflow', python: 'Stay exact' },
    },
    {
      about: 'No value',
      answers: { typescript: '`undefined` and `null`', java: '`null`', python: '`None`' },
    },
  ],
  recursion: [
    {
      about: 'Too many nested calls',
      answers: {
        typescript: '`RangeError`',
        java: '`StackOverflowError`',
        python: '`RecursionError`',
      },
    },
    {
      about: 'What sets the limit',
      answers: {
        typescript: 'The browser',
        java: 'The thread’s stack size, `-Xss`',
        python: '1,000 calls by default',
      },
    },
  ],
};
