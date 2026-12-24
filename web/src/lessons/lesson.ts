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

export type LessonPart = TextPart | NamedPart;

const namedKinds: readonly NamedPart['kind'][] = ['walkthrough', 'experiment'];

const isCode = (token: Token | undefined, language: string): token is Tokens.Code =>
  token?.type === 'code' && (token as Tokens.Code).lang === language;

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
    const output = tokens[index + 1];
    if (!isCode(token, codeBlock) || !isCode(output, 'output')) {
      throw new Error(
        `Every code block has to be \`${codeBlock}\` with its output after it. This one doesn't:\n${token.raw}`,
      );
    }
    endProse();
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
