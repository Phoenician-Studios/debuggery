import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readQuestions } from './readQuestions.ts';

const section = (question: string, point: string) =>
  `## Explain it\n\nAnswer out loud before you open the points: **${question}**\n\n<details>\n<summary>What a good answer covers</summary>\n\n- ${point}\n\n</details>\n`;

const lesson = {
  track: 'java',
  stage: 'the-basics',
  summary: 'A summary.',
  terms: ['heap'],
  minutes: 5,
  concepts: ['references'],
};

let repoRoot: string;
beforeEach(() => {
  repoRoot = mkdtempSync(join(tmpdir(), 'questions-'));
  mkdirSync(join(repoRoot, 'lessons'));
  mkdirSync(join(repoRoot, 'dsa'));
});
afterEach(() => rmSync(repoRoot, { recursive: true }));

function write(file: string, text: string) {
  const path = join(repoRoot, file);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

function writeLesson(id: string, order: number, text: string, sharedText?: string) {
  write(
    `lessons/${id}/lesson.json`,
    JSON.stringify({ ...lesson, id, order, title: `About ${id}`, sharedText }),
  );
  write(`lessons/${id}/lesson.md`, text);
}

describe('readQuestions', () => {
  it('reads the question of each lesson that has one, in reading order', () => {
    writeLesson('a-later', 2, section('Java copies `x`, so what is y?', 'Point'));
    writeLesson('b-first', 1, `Text.\n\n${section('what is `x`?', 'It is **x**.')}`);
    writeLesson('c-none', 3, 'No question here.');
    expect(readQuestions(repoRoot)).toEqual([
      {
        source: 'lesson',
        pageId: 'b-first',
        title: 'About b-first',
        href: expect.stringContaining('/lessons/b-first') as string,
        subject: 'java',
        question: 'What is <code>x</code>?',
        points: ['It is <strong>x</strong>.'],
      },
      expect.objectContaining({ pageId: 'a-later' }),
    ]);
  });

  it('asks a question that languages share with each one’s own points', () => {
    write('lessons/shared/loops.md', '## Explain it\n\n```in-language\nexplaining\n```\n');
    const own = section('when does it stop?', 'After `break`.').replace('Explain it', 'explaining');
    writeLesson('java-loops', 1, own, 'loops');
    expect(readQuestions(repoRoot)).toEqual([
      expect.objectContaining({
        pageId: 'java-loops',
        question: 'When does it stop?',
        points: ['After <code>break</code>.'],
      }),
    ]);
  });

  it('reads the ones about data structures from a file of their own', () => {
    const topic = {
      id: 'pile',
      order: 1,
      depth: 'basics',
      title: 'Piles',
      summary: 'Things on things.',
      minutes: 3,
      problems: [],
      builds: [
        { id: 'one', title: 'One way' },
        { id: 'two', title: 'Another way' },
      ],
      costs: [{ operation: 'Add', costs: ['O(1)', 'O(n)'], why: 'Because.' }],
    };
    write('dsa/pile/topic.json', JSON.stringify(topic));
    write('dsa/pile/explain.md', section('what is a pile?', 'Things.'));
    expect(readQuestions(repoRoot)).toEqual([
      expect.objectContaining({ source: 'topic', pageId: 'pile', subject: 'dsa' }),
    ]);
  });

  it('finds questions in the real lessons', () => {
    expect(readQuestions(resolve(import.meta.dirname, '../..')).length).toBeGreaterThan(50);
  });
});
