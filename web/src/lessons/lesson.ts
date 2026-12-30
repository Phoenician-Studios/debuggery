import { marked, Renderer, type Token, type Tokens } from 'marked';
import type { ColoredLine } from '../code/coloredLine.ts';
import type { FileDiff } from '../code/fileDiff.ts';
import { sectionHeadingId, sectionIdOf, type PageSection } from '../contents/sections.ts';
import {
  findLanguage,
  forEachLanguage,
  languageIds,
  type LanguageId,
} from '../languages/languages.ts';
import { colorCode } from '../code/colorCode.ts';
import type { CodeLanguage } from '../code/languages.ts';
import { changeFile } from './changeFile.ts';
import { colorFile, type PageLanguage } from '../code/colorFile.ts';

export type TextPart =
  /** `sections` are the second-level headings in the text. */
  | { kind: 'prose'; html: string; sections: PageSection[] }
  /** `output` is what the code prints. CI runs it to make sure. */
  | { kind: 'example'; code: string; colored: ColoredLine[]; output: string };

/** How the examples of a lesson are written. */
export interface ExampleFormat {
  /** What their code blocks are marked with. */
  codeBlock: string;
  language: CodeLanguage;
  /** What else the files of an example can be in. Their blocks are marked with the same word. */
  otherLanguages?: readonly PageLanguage[];
  /** Whether each example is written in every language that the site teaches. */
  inEveryLanguage?: boolean | undefined;
}

/** Something that the page draws in place, by name: a drawing or an experiment. */
export type NamedPart =
  { kind: 'walkthrough'; name: string } | { kind: 'experiment'; name: string };

export interface SourceFile {
  name: string;
  code: string;
}

/** A file of an example that's laid out like a project, such as `TrailController.java`. */
export interface ProjectFile extends SourceFile {
  colored: ColoredLine[];
}

/** An example in several files, as an application would have them. */
export interface ProjectPart {
  kind: 'project';
  files: ProjectFile[];
  /** The results of its tests, or each call to it with the result under it. */
  output: string;
  /** The code that starts and calls the files, for CI. The build leaves it out of the page. */
  hidden?: SourceFile[];
}

/** The project before it with one change, such as a wrong line and the right one. */
export interface ChangePart {
  kind: 'change';
  diff: FileDiff;
  output: string;
  /** The whole project with the change made, for CI. The build leaves it out of the page. */
  project?: SourceFile[];
}

/** The same example in each language, with what each version prints. */
export interface ExampleInEveryLanguage {
  kind: 'example-in-every-language';
  code: Record<LanguageId, string>;
  colored: Record<LanguageId, ColoredLine[]>;
  output: Record<LanguageId, string>;
}

export type LessonPart = TextPart | ExampleInEveryLanguage | ProjectPart | ChangePart | NamedPart;

export type ExamplePart = Exclude<LessonPart, { kind: 'prose' } | NamedPart>;

const namedKinds: readonly NamedPart['kind'][] = ['walkthrough', 'experiment'];

const isCode = (token: Token | undefined, language: string): token is Tokens.Code =>
  token?.type === 'code' && (token as Tokens.Code).lang === language;

/**
 * Marks a block whose code isn't on the page. On its own, it's the code that runs a project
 * example. With a name after it, it's a file that the others import, such as `hidden api.ts`.
 */
export const hiddenMark = 'hidden';

interface NamedBlock extends SourceFile {
  isHidden: boolean;
  language: CodeLanguage | PageLanguage;
}

/** The blocks from here on that have a name, such as one marked `java Trail.java`. */
function namedBlocksFrom(
  tokens: readonly Token[],
  start: number,
  format: ExampleFormat,
): NamedBlock[] {
  const languageOf = (mark: string) =>
    mark === format.codeBlock
      ? format.language
      : format.otherLanguages?.find((other) => other === mark);
  const blocks: NamedBlock[] = [];
  for (const token of tokens.slice(start)) {
    if (token.type !== 'code') break;
    const { lang = '', text } = token as Tokens.Code;
    const [mark = '', name, hiddenName = hiddenMark] = lang.split(' ');
    const language = languageOf(mark);
    if (!language || !name) break;
    const isHidden = name === hiddenMark;
    blocks.push({ name: isHidden ? hiddenName : name, code: text, isHidden, language });
  }
  return blocks;
}

function projectOf(blocks: readonly NamedBlock[], output: string): ProjectPart {
  const files = blocks
    .filter(({ isHidden }) => !isHidden)
    .map(({ name, code, language }) => ({ name, code, colored: colorFile(code, language) }));
  const hidden = blocks
    .filter(({ isHidden }) => isHidden)
    .map(({ name, code }) => ({ name, code }));
  return { kind: 'project', files, output, ...(hidden.length > 0 && { hidden }) };
}

const isInTheSwitch = (codeBlock: string) =>
  languageIds.some((id) => findLanguage(id).codeBlock === codeBlock);

/**
 * The example that starts here: a block for each language, in the order of the switch. The versions
 * share the output after the last one, or each has its own.
 */
function exampleInEveryLanguage(
  tokens: readonly Token[],
  start: number,
): { part: ExampleInEveryLanguage; blockCount: number } {
  const textAt = (offset: number, mark: string) => {
    const token = tokens[start + offset];
    if (isCode(token, mark)) return token.text;
    const marks = languageIds.map((id) => findLanguage(id).codeBlock).join(', ');
    throw new Error(
      `Every example needs a block for each language (${marks}) and then one output, or an output after each. This one doesn't have them:\n${tokens[start]?.raw}`,
    );
  };
  const hasOwnOutputs = isCode(tokens[start + 1], 'output');
  const blocksPerVersion = hasOwnOutputs ? 2 : 1;
  const offsetOf = (id: LanguageId) => languageIds.indexOf(id) * blocksPerVersion;

  const code = forEachLanguage((id) => textAt(offsetOf(id), findLanguage(id).codeBlock));
  const output = forEachLanguage((id) =>
    textAt(hasOwnOutputs ? offsetOf(id) + 1 : languageIds.length, 'output'),
  );
  if (hasOwnOutputs && new Set(Object.values(output)).size === 1) {
    throw new Error(
      `All versions of this example print the same, so they need one output, after the last:\n${tokens[start]?.raw}`,
    );
  }
  return {
    part: {
      kind: 'example-in-every-language',
      code,
      colored: forEachLanguage((id) => colorCode(code[id], id)),
      output,
    },
    blockCount: hasOwnOutputs ? 2 * languageIds.length : languageIds.length + 1,
  };
}

/** Every file of the last project in these parts, as the changes after it left them. */
function lastProjectIn(parts: readonly LessonPart[]): readonly SourceFile[] {
  const last = parts.findLast(({ kind }) => kind === 'project' || kind === 'change');
  if (last?.kind === 'change') return last.project ?? [];
  if (last?.kind !== 'project') return [];
  return [...last.files, ...(last.hidden ?? [])].map(({ name, code }) => ({ name, code }));
}

/** The name of the file that a `diff` block changes. */
function changedFileOf(token: Token): string | undefined {
  const [language, name] =
    token.type === 'code' ? ((token as Tokens.Code).lang ?? '').split(' ') : [];
  return language === 'diff' ? name : undefined;
}

const isSectionHeading = (token: Token): token is Tokens.Heading =>
  token.type === 'heading' && (token as Tokens.Heading).depth === 2;

/** Gives the headings of sections an id, so the page's list of contents can go to them. */
class SectionRenderer extends Renderer {
  override heading(heading: Tokens.Heading): string {
    if (!isSectionHeading(heading)) return super.heading(heading);
    const id = sectionHeadingId(sectionIdOf(heading.text));
    return `<h2 id="${id}" tabindex="-1">${this.parser.parseInline(heading.tokens)}</h2>\n`;
  }
}

function proseOf(tokens: Token[]): TextPart {
  return {
    kind: 'prose',
    html: marked.parser(tokens, { renderer: new SectionRenderer() }),
    sections: tokens
      .filter(isSectionHeading)
      .map(({ text }) => ({ id: sectionIdOf(text), title: text })),
  };
}

/**
 * Splits a lesson's Markdown into prose and examples. An example is a block in the track's
 * language followed by an `output` block, and code in any other form is refused, so a lesson
 * can't show code that nobody has run. The build does this, because it takes big parsers.
 * An example in several files has a block for each, with the file's name after the language, and one
 * called `hidden` when it needs code to run that a reader shouldn't have to look at. A `diff` block
 * after it changes one of its files, with `@@` for the lines between two places, and has the output
 * of the changed example under it.
 * In a lesson with its examples in every language, each example is a block for every one of them and
 * then the one output they share, or an output after each. If the track's own language isn't one of them, as with SQL, an
 * example can also be in that alone.
 * A `walkthrough` block holds the name of a drawing, and an `experiment` block that of an experiment.
 */
export function parseLesson(markdown: string, format: ExampleFormat): LessonPart[] {
  const { codeBlock, language } = format;
  const parts: LessonPart[] = [];
  let prose: Token[] = [];
  const endProse = () => {
    if (prose.length > 0) parts.push(proseOf(prose));
    prose = [];
  };

  const tokens = marked.lexer(markdown).filter((token) => token.type !== 'space');
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!token) continue;
    if (token.type !== 'code') {
      prose.push(token);
      continue;
    }
    const named = namedKinds.find((kind) => isCode(token, kind));
    if (named) {
      endProse();
      parts.push({ kind: named, name: (token as Tokens.Code).text });
      continue;
    }
    if (format.inEveryLanguage && (isInTheSwitch(codeBlock) || !isCode(token, codeBlock))) {
      endProse();
      const { part, blockCount } = exampleInEveryLanguage(tokens, index);
      parts.push(part);
      index += blockCount - 1;
      continue;
    }
    const blocks = namedBlocksFrom(tokens, index, format);
    const output = tokens[index + Math.max(blocks.length, 1)];
    const changedFile = changedFileOf(token);
    const hasCode =
      isCode(token, codeBlock) || changedFile || blocks.some(({ isHidden }) => !isHidden);
    if (!hasCode || !isCode(output, 'output')) {
      throw new Error(
        `Every code block has to be \`${codeBlock}\` with its output after it. This one doesn't:\n${token.raw}`,
      );
    }
    endProse();
    if (blocks.length > 0) {
      parts.push(projectOf(blocks, output.text));
      index += blocks.length;
      continue;
    }
    if (changedFile) {
      const diff = { path: changedFile, lines: (token as Tokens.Code).text.split('\n') };
      const project = changeFile(lastProjectIn(parts), diff);
      parts.push({ kind: 'change', diff, output: output.text, project });
      index += 1;
      continue;
    }
    parts.push({
      kind: 'example',
      code: token.text,
      colored: colorCode(token.text, language),
      output: output.text,
    });
    index += 1;
  }
  endProse();
  return parts;
}

/** The names of the experiments in a lesson. */
export const experimentsIn = (parts: readonly LessonPart[]): string[] =>
  parts.flatMap((part) => (part.kind === 'experiment' ? [part.name] : []));
