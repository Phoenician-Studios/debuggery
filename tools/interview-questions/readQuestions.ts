import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { topicSpecSchema } from '../../web/src/catalog/topicSpec.ts';
import { lessonHref, topicHref } from '../../web/src/addresses/hrefs.ts';
import type { PracticeQuestion } from '../../web/src/catalog/practiceQuestion.ts';
import { explainIt } from '../../web/src/explain-it/explainIt.ts';
import { readLesson } from '../lessons/readLesson.ts';

type QuestionPage = Omit<PracticeQuestion, 'question' | 'points'>;

const html = (markdown: string) => marked.parseInline(markdown, { async: false });

function foldersWith(file: string, parent: string): string[] {
  return readdirSync(parent)
    .map((name) => join(parent, name))
    .filter((folder) => existsSync(join(folder, file)));
}

/** In a lesson the question continues a sentence. On a page of its own it starts one. */
const asSentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const readJson = (file: string): unknown => JSON.parse(readFileSync(file, 'utf8'));

/** The question in a page's text, or an empty list if the page has none. */
function questionOf(page: QuestionPage, text: string): PracticeQuestion[] {
  const found = explainIt(text);
  if (!found) return [];
  return [{ ...page, question: html(asSentence(found.question)), points: found.points.map(html) }];
}

function lessonQuestions(repoRoot: string): PracticeQuestion[] {
  return foldersWith('lesson.md', join(repoRoot, 'lessons'))
    .map((folder) => readLesson(folder))
    .sort((a, b) => a.lesson.order - b.lesson.order)
    .flatMap(({ lesson: { id, title, track }, text }) =>
      questionOf(
        { source: 'lesson', pageId: id, title, href: lessonHref(id), subject: track },
        text,
      ),
    );
}

function topicQuestions(repoRoot: string): PracticeQuestion[] {
  return foldersWith('explain.md', join(repoRoot, 'dsa'))
    .map((folder) => ({
      topic: topicSpecSchema.parse(readJson(join(folder, 'topic.json'))),
      text: readFileSync(join(folder, 'explain.md'), 'utf8'),
    }))
    .sort((a, b) => a.topic.order - b.topic.order)
    .flatMap(({ topic, text }) =>
      questionOf(
        {
          source: 'topic',
          pageId: topic.id,
          title: topic.title,
          href: topicHref(topic),
          subject: 'dsa',
        },
        text,
      ),
    );
}

/** Every "Explain it" question on the site, in reading order within a subject. */
export function readQuestions(repoRoot: string): PracticeQuestion[] {
  return [...lessonQuestions(repoRoot), ...topicQuestions(repoRoot)];
}
