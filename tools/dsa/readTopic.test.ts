import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { readTopicContent } from './readTopic.ts';

let scratchDir: string;
let topicDir: string;

beforeEach(() => {
  scratchDir = mkdtempSync(join(tmpdir(), 'debuggery-topic-'));
  topicDir = join(scratchDir, 'stack');
  cpSync(join(process.cwd(), 'dsa/stack'), topicDir, { recursive: true });
});
afterEach(() => rmSync(scratchDir, { recursive: true, force: true }));

describe('readTopicContent', () => {
  it('reads every build and every language', () => {
    const { overviewHtml, builds, languageNotes } = readTopicContent(topicDir);
    expect(overviewHtml).toContain('<h2>What matters most</h2>');
    expect(builds.map(({ id }) => id)).toEqual(['on-an-array', 'linked-nodes']);
    expect(builds[0]?.code.python).toMatch(/^class Stack\[T\]:/);
    expect(Object.keys(languageNotes)).toEqual(['typescript', 'java', 'python']);
  });

  it.each(['builds/linked-nodes/example.java', 'languages/python.md', 'overview.md'])(
    'fails when %s is missing',
    (path) => {
      rmSync(join(topicDir, path));
      expect(() => readTopicContent(topicDir)).toThrow(/ENOENT/);
    },
  );

  it('reads the interview question without its heading', () => {
    const { explainHtml } = readTopicContent(topicDir);
    expect(explainHtml).toMatch(/^<p>Answer out loud/);
    expect(explainHtml).toContain('<summary>What a good answer covers</summary>');
  });

  it('leaves the question out when a topic has none', () => {
    rmSync(join(topicDir, 'explain.md'));
    expect(readTopicContent(topicDir)).not.toHaveProperty('explainHtml');
  });

  it.each([
    ['another heading', '## Say it\n\n- One.', /has to start with/],
    ['no question', '## Explain it\n\n- One.', /needs a question/],
  ])('fails when the question has %s', (_name, text, message) => {
    writeFileSync(join(topicDir, 'explain.md'), text);
    expect(() => readTopicContent(topicDir)).toThrow(message);
  });

  it("fails when a build isn't listed", () => {
    mkdirSync(join(topicDir, 'builds/forgotten'));
    expect(() => readTopicContent(topicDir)).toThrow(/doesn't list forgotten/);
  });

  it("fails when the folder and the id don't match", () => {
    const renamed = join(scratchDir, 'pile');
    cpSync(topicDir, renamed, { recursive: true });
    expect(() => readTopicContent(renamed)).toThrow(/says its id is stack/);
  });
});
