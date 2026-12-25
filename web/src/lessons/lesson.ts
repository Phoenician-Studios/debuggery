import { marked, Renderer, type Token, type Tokens } from 'marked';
import type { ColoredLine } from '../code/coloredLine.ts';
import { sectionHeadingId, sectionIdOf, type PageSection } from '../contents/sections.ts';
import { colorCode } from '../editor/colorCode.ts';
import type { CodeLanguage } from '../editor/languages.ts';

export type TextPart =
  /** `sections` are the second-level headings in the text. */
  | { kind: 'prose'; html: string; sections: PageSection[] }
  /** `output` is what the code prints. CI runs it to make sure. */
  | { kind: 'example'; code: string; colored: ColoredLine[]; output: string };

/** How the examples of a lesson are written. */
interface ExampleFormat {
  /** What their code blocks are marked with. */
  codeBlock: string;
  language: CodeLanguage;
}

/** Something that the page draws in place, by name: a drawing or an experiment. */
export type NamedPart =
  { kind: 'walkthrough'; name: string } | { kind: 'experiment'; name: string };

/** A file of an example that's laid out like a project, such as `TrailController.java`. */
export interface ProjectFile {
  name: string;
  code: string;
  colored: ColoredLine[];
}

/** An example in several files, as an application would have them. */
export interface ProjectPart {
  kind: 'project';
  files: ProjectFile[];
  /** The results of its tests, or each call to it with the result under it. */
  output: string;
  /** The code that starts and calls the files, for CI. The build leaves it out of the page. */
  hidden?: string;
}

export type LessonPart = TextPart | ProjectPart | NamedPart;

const namedKinds: readonly NamedPart['kind'][] = ['walkthrough', 'experiment'];

const isCode = (token: Token | undefined, language: string): token is Tokens.Code =>
  token?.type === 'code' && (token as Tokens.Code).lang === language;

/** The name of the block with the code that runs a project example and isn't on the page. */
const hiddenName = 'hidden';

interface NamedBlock {
  name: string;
  code: string;
}

/** The blocks from here on that have a name, such as one marked `java Trail.java`. */
function namedBlocksFrom(tokens: readonly Token[], start: number, codeBlock: string): NamedBlock[] {
  const blocks: NamedBlock[] = [];
  for (const token of tokens.slice(start)) {
    if (token.type !== 'code') break;
    const { lang = '', text } = token as Tokens.Code;
    const [language, name] = lang.split(' ');
    if (language !== codeBlock || !name) break;
    blocks.push({ name, code: text });
  }
  return blocks;
}

function projectOf(
  blocks: readonly NamedBlock[],
  output: string,
  language: CodeLanguage,
): ProjectPart {
  const hidden = blocks.find(({ name }) => name === hiddenName);
  const files = blocks
    .filter((block) => block !== hidden)
    .map(({ name, code }) => ({ name, code, colored: colorCode(code, language) }));
  return {
    kind: 'project',
    files,
    output,
    ...(hidden && { hidden: hidden.code }),
  };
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
 * called `hidden` when it needs code to run that a reader shouldn't have to look at.
 * A `walkthrough` block holds the name of a drawing, and an `experiment` block that of an experiment.
 */
export function parseLesson(
  markdown: string,
  { codeBlock, language }: ExampleFormat,
): LessonPart[] {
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
    const blocks = namedBlocksFrom(tokens, index, codeBlock);
    const output = tokens[index + Math.max(blocks.length, 1)];
    const hasCode = isCode(token, codeBlock) || blocks.some(({ name }) => name !== hiddenName);
    if (!hasCode || !isCode(output, 'output')) {
      throw new Error(
        `Every code block has to be \`${codeBlock}\` with its output after it. This one doesn't:\n${token.raw}`,
      );
    }
    endProse();
    if (blocks.length > 0) {
      parts.push(projectOf(blocks, output.text, language));
      index += blocks.length;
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
