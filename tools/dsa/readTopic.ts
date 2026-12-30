import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { marked } from 'marked';
import { colorCode } from '../../web/src/code/colorCode.ts';
import {
  findLanguage,
  forEachLanguage,
  type LanguageId,
} from '../../web/src/languages/languages.ts';
import { topicSpecSchema, type TopicSpec } from '../../web/src/catalog/topicSpec.ts';
import type { BuildContent, TopicContent } from '../../web/src/dsa/topic.ts';
import { explainIt } from '../../web/src/explain-it/explainIt.ts';
import { explainItTitle } from '../../web/src/explain-it/explainItTitle.ts';
import { parseLesson, type TextPart } from '../../web/src/lessons/lesson.ts';

const textOf = (...path: string[]) => readFileSync(join(...path), 'utf8').trimEnd();
const htmlOf = (...path: string[]) => marked.parse(textOf(...path), { async: false });

export function readTopicSpec(topicDir: string): TopicSpec {
  const spec = topicSpecSchema.parse(JSON.parse(textOf(topicDir, 'topic.json')));
  if (spec.id !== basename(topicDir)) throw new Error(`${topicDir} says its id is ${spec.id}`);
  return spec;
}

/** Reads a topic's folder. It throws when a build or a language is missing. */
export function readTopicContent(topicDir: string): TopicContent {
  const buildIds = readTopicSpec(topicDir).builds.map(({ id }) => id);
  const unused = readdirSync(join(topicDir, 'builds')).filter((id) => !buildIds.includes(id));
  if (unused.length > 0) throw new Error(`topic.json in ${topicDir} doesn't list ${unused}`);
  const explainPath = join(topicDir, 'explain.md');

  return {
    overviewHtml: htmlOf(topicDir, 'overview.md'),
    builds: buildIds.map((id) => readBuild(join(topicDir, 'builds', id), id)),
    languageNotes: forEachLanguage((language) =>
      readLanguageNotes(join(topicDir, 'languages', `${language}.md`), language),
    ),
    ...(existsSync(explainPath) && { explainHtml: readExplainIt(explainPath) }),
  };
}

/** The question without its heading, which the page writes itself. */
function readExplainIt(path: string): string {
  const text = textOf(path);
  const heading = `## ${explainItTitle}\n`;
  if (!text.startsWith(heading) || !explainIt(text)) {
    throw new Error(`${path} has to start with "${heading.trim()}"`);
  }
  return marked.parse(text.slice(heading.length), { async: false });
}

function readLanguageNotes(path: string, language: LanguageId): TextPart[] {
  const { codeBlock } = findLanguage(language);
  return parseLesson(textOf(path), { codeBlock, language }).map((part) => {
    // A page's one drawing is chosen by its id, in web/src/dsa/drawings/drawings.ts.
    if (part.kind !== 'prose' && part.kind !== 'example') {
      throw new Error(`${path} can't have a block of the kind ${part.kind}`);
    }
    return part;
  });
}

function readBuild(buildDir: string, id: string): BuildContent {
  const code = forEachLanguage((language) =>
    textOf(buildDir, `example.${findLanguage(language).extension}`),
  );
  return {
    id,
    notesHtml: htmlOf(buildDir, 'notes.md'),
    code,
    colored: forEachLanguage((language) => colorCode(code[language], language)),
    output: textOf(buildDir, 'output.txt'),
  };
}
