import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { marked } from 'marked';
import type { Plugin } from 'vite';
import { findLanguage, forEachLanguage } from '../../dsa/languages.ts';
import { sectionIdOf } from '../../contents/sections.ts';
import { parseLesson, type TextPart } from '../lesson.ts';
import { lessonIds, type LessonId, type PrototypeLesson, type SharedPart } from './content.ts';

const moduleId = 'virtual:prototype-lessons';
const contentDir = join(import.meta.dirname, 'content');
const about: Record<LessonId, Pick<PrototypeLesson, 'title' | 'minutes'>> = {
  variables: { title: 'Variables and types', minutes: 7 },
  recursion: { title: 'Recursion', minutes: 4 },
};

/** Text before the first heading, then each heading's title and text. */
function splitAtHeadings(markdown: string): [title: string, text: string][] {
  const [opening = '', ...rest] = markdown.split(/^## /m);
  return [
    ['', opening],
    ...rest.map((part): [string, string] => {
      const end = part.indexOf('\n');
      return [part.slice(0, end).trim(), part.slice(end + 1)];
    }),
  ];
}

function sharedParts(markdown: string): SharedPart[] {
  return markdown
    .split(/^```in-language\n(.+)\n```$/m)
    .map((text, index): SharedPart =>
      index % 2 === 1
        ? { kind: 'in-language', slot: text }
        : { kind: 'shared', html: marked.parse(text.trim(), { async: false }) },
    )
    .filter((part) => part.kind === 'in-language' || part.html !== '');
}

function readLesson(id: LessonId): PrototypeLesson {
  const read = (name: string) => readFileSync(join(contentDir, id, `${name}.md`), 'utf8');
  const sections = splitAtHeadings(read('shared')).map(([title, text]) => ({
    id: title ? sectionIdOf(title) : 'opening',
    ...(title && { title }),
    parts: sharedParts(text),
  }));
  const slots = sections.flatMap(({ parts }) =>
    parts.flatMap((part) => (part.kind === 'in-language' ? [part.slot] : [])),
  );
  const inLanguage = forEachLanguage((language) => {
    const { codeBlock } = findLanguage(language);
    const written = new Map(splitAtHeadings(read(language)).slice(1));
    return Object.fromEntries(
      slots.map((slot) => {
        const text = written.get(slot);
        if (!text) throw new Error(`${id} has no "${slot}" in ${language}`);
        return [slot, parseLesson(text, { codeBlock, language }) as TextPart[]];
      }),
    );
  });
  return { id, ...about[id], sections, inLanguage };
}

export function prototypeLessons(): Plugin {
  return {
    name: 'prototype-lessons',
    resolveId: (id) => (id === moduleId ? `\0${moduleId}` : undefined),
    load(id) {
      if (id !== `\0${moduleId}`) return undefined;
      return `export default ${JSON.stringify(lessonIds.map(readLesson))};`;
    },
  };
}
