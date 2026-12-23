import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { marked } from 'marked';
import { colorCode } from '../../web/src/editor/colorCode.ts';
import { findLanguage, forEachLanguage } from '../../web/src/dsa/languages.ts';
import {
  topicSpecSchema,
  type BuildContent,
  type TopicContent,
  type TopicSpec,
} from '../../web/src/dsa/topic.ts';
import { parseLesson } from '../../web/src/lessons/lesson.ts';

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

  return {
    overviewHtml: htmlOf(topicDir, 'overview.md'),
    builds: buildIds.map((id) => readBuild(join(topicDir, 'builds', id), id)),
    languageNotes: forEachLanguage((language) =>
      parseLesson(textOf(topicDir, 'languages', `${language}.md`), {
        codeBlock: findLanguage(language).codeBlock,
        language,
      }),
    ),
  };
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
