import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import { topicSpecSchema } from '../../web/src/dsa/topic.ts';
import { topicHref } from '../../web/src/dsa/dsaRoute.ts';
import type { PracticeQuestion } from '../../web/src/interview-practice/question.ts';
import { explainIt } from '../../web/src/lessons/explainIt.ts';
import { lessonSpecSchema } from '../../web/src/lessons/lessonSpec.ts';
import { lessonHref } from '../../web/src/practice/practiceRoute.ts';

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
function questionOf(page: QuestionPage, textFile: string): PracticeQuestion[] {
  const found = explainIt(readFileSync(textFile, 'utf8'));
  if (!found) return [];
  return [{ ...page, question: html(asSentence(found.question)), points: found.points.map(html) }];
}

function lessonQuestions(repoRoot: string): PracticeQuestion[] {
  return foldersWith('lesson.md', join(repoRoot, 'lessons'))
    .map((folder) => ({
      lesson: lessonSpecSchema.parse(readJson(join(folder, 'lesson.json'))),
      textFile: join(folder, 'lesson.md'),
    }))
    .sort((a, b) => a.lesson.order - b.lesson.order)
    .flatMap(({ lesson: { id, title, track }, textFile }) =>
      questionOf(
        { source: 'lesson', pageId: id, title, href: lessonHref(id), subject: track },
        textFile,
      ),
    );
}

function topicQuestions(repoRoot: string): PracticeQuestion[] {
  return foldersWith('explain.md', join(repoRoot, 'dsa'))
    .map((folder) => ({
      topic: topicSpecSchema.parse(readJson(join(folder, 'topic.json'))),
      textFile: join(folder, 'explain.md'),
    }))
    .sort((a, b) => a.topic.order - b.topic.order)
    .flatMap(({ topic, textFile }) =>
      questionOf(
        {
          source: 'topic',
          pageId: topic.id,
          title: topic.title,
          href: topicHref(topic),
          subject: 'dsa',
        },
        textFile,
      ),
    );
}

/** Every "Explain it" question on the site, in reading order within a subject. */
export function readQuestions(repoRoot: string): PracticeQuestion[] {
  return [...lessonQuestions(repoRoot), ...topicQuestions(repoRoot)];
}
