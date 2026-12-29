import type { LanguageId } from '../../web/src/languages/languages.ts';
import {
  hiddenMark,
  parseLesson,
  type ExampleFormat,
  type LessonPart,
  type SourceFile,
} from '../../web/src/lessons/lesson.ts';
import type { AnyExample, Example } from './example.ts';

type RunPart = Exclude<
  Extract<LessonPart, { output: string }>,
  { kind: 'example-in-every-language' }
>;

const isRun = (part: LessonPart): part is RunPart =>
  'output' in part && part.kind !== 'example-in-every-language';

/** What to call the file with the code that runs a project, so that its language accepts it. */
const hiddenFiles: Partial<Record<string, string>> = {
  java: 'Hidden.java',
  tsx: 'hidden.tsx',
  ts: 'hidden.ts',
};

const importedBy = ({ code }: SourceFile) =>
  [...code.matchAll(/ from '\.\/([\w-]+)';$/gm)].flatMap(([, name]) => name ?? []);

/**
 * A lesson shows a file once, so an example can import one that an example before it has. Returns
 * the example's own files with the ones they need from those before.
 */
function withFilesFrom(
  earlier: Map<string, SourceFile>,
  files: readonly SourceFile[],
): SourceFile[] {
  const all = [...files];
  const nameOf = ({ name }: SourceFile) => name.replace(/\.tsx?$/, '');
  for (const file of all) {
    for (const name of importedBy(file)) {
      const missing = all.some((other) => nameOf(other) === name) ? undefined : earlier.get(name);
      if (missing) all.push(missing);
    }
  }
  for (const file of files) earlier.set(nameOf(file), file);
  return all;
}

/**
 * One language's version of each example, in a lesson that has them in every language. In a lesson
 * about SQL, each comes with the last SQL before it, which fills the database that it runs on.
 */
export function examplesInLanguage(
  markdown: string,
  lessonId: string,
  format: ExampleFormat,
  language: LanguageId,
): Example[] {
  const needsTables = format.language === 'sql';
  const examples: Example[] = [];
  let tables: string | undefined;
  for (const part of parseLesson(markdown, format)) {
    if (part.kind === 'example' && needsTables) tables = part.code;
    if (part.kind !== 'example-in-every-language') continue;
    const name = `${lessonId}-${examples.length + 1}`;
    if (needsTables && tables === undefined) {
      throw new Error(`${name} needs an example in SQL before it, to fill its database`);
    }
    const { code, output } = part;
    examples.push({
      name,
      code: code[language],
      output: output[language],
      ...(tables !== undefined && { tables }),
    });
  }
  return examples;
}

/** The examples of a lesson in its track's language, in the form that the checkers run. */
export function examplesIn(
  markdown: string,
  lessonId: string,
  format: ExampleFormat,
): AnyExample[] {
  const fileName = (name: string) =>
    (name === hiddenMark ? hiddenFiles[format.codeBlock] : undefined) ?? name;

  const earlier = new Map<string, SourceFile>();
  return parseLesson(markdown, format)
    .filter(isRun)
    .map((part, index, parts) => {
      const name = `${lessonId}-${index + 1}`;
      const { output } = part;
      if (part.kind === 'example') return { name, code: part.code, output };
      const files =
        part.kind === 'change' ? (part.project ?? []) : [...part.files, ...(part.hidden ?? [])];
      return {
        name,
        files: withFilesFrom(
          earlier,
          files.map((file) => ({ name: fileName(file.name), code: file.code })),
        ),
        output,
        isCorrected: parts[index + 1]?.kind === 'change',
      };
    });
}
