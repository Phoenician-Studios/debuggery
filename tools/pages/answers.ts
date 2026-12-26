import { JSDOM } from 'jsdom';
import { marked } from 'marked';
import { plainText } from './page.ts';

/** What gives away how to solve something, to check that its page doesn't. */
export interface Answers {
  /** What people call the idea. */
  names: readonly string[];
  /** The names that the page can't do without, such as the one of the function to write. */
  neededWords: readonly string[];
  /** Explanations, in Markdown. */
  texts: readonly string[];
  /** The solution. */
  code: string;
  /** What the page is meant to show, in Markdown or code. Some of it can be in an answer as well. */
  given: readonly string[];
}

/** What's drawn in the middle of a line, colored code included. */
const insideLine = 'a, b, code, em, i, span, strong';

/** The answers that a page holds, whether they can be seen on it or not. */
export function answersOn(html: string, answers: Answers): string[] {
  const text = readableText(html);
  const hasName = (name: string) => nameIn(text, name);
  const unneeded = answers.neededWords.find(
    (word) => !answers.names.includes(word) || !hasName(word),
  );
  if (unneeded) throw new Error(`“${unneeded}” doesn’t need to be allowed`);

  const given = answers.given.map(collapse).join('\n') + answers.given.map(textOf).join('\n');
  const passages = [
    ...answers.texts.flatMap(sentencesIn),
    ...answers.code.split('\n').map(collapse),
  ];
  return [
    ...answers.names.filter((name) => !answers.neededWords.includes(name) && hasName(name)),
    ...passages.filter(
      (passage) => /\w.*\w/.test(passage) && !given.includes(passage) && text.includes(passage),
    ),
  ];
}

/** Everything there is to read in a page, and what's in its attributes, such as links and labels. */
function readableText(html: string): string {
  const { document } = new JSDOM(html).window;
  for (const element of document.querySelectorAll('script, style')) element.remove();
  const elements = [...document.querySelectorAll('*')];
  const attributes = elements.flatMap((element) =>
    [...element.attributes].map(({ value }) => value),
  );
  // Otherwise the last word of a paragraph and the first of the next would read as one.
  for (const element of elements) if (!element.matches(insideLine)) element.append(' ');
  return [document.documentElement.textContent, ...attributes].map(collapse).join('\n');
}

/** Compares word by word, because a link has hyphens where a name has spaces. */
function nameIn(text: string, name: string): boolean {
  return ` ${wordsOf(text)} `.includes(` ${wordsOf(name)} `);
}

const wordsOf = (text: string) => text.toLowerCase().split(/\W+/).join(' ').trim();

function sentencesIn(markdown: string): string[] {
  return textOf(markdown).split(/(?<=[.!?:])\s/);
}

const textOf = (markdown: string) => plainText(marked.parse(markdown, { async: false }));
const collapse = (code: string) => code.replace(/\s+/g, ' ').trim();
