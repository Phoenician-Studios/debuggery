import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { sectionHeadingId } from '../../contents/sections.ts';
import { LanguageExample } from '../../dsa/LanguageExample.tsx';
import { findLanguage, type LanguageId } from '../../dsa/languages.ts';
import { ProseHtml } from '../../practice/ProseHtml.tsx';
import type { TextPart } from '../lesson.ts';
import type { LessonSection, PrototypeLesson } from './content.ts';

export interface VariantProps {
  lesson: PrototypeLesson;
  language: LanguageId;
  onLanguage: (language: LanguageId) => void;
}

export function Section({ section, children }: { section: LessonSection; children: ReactNode }) {
  const { id, title } = section;
  if (!title) return <section aria-label="Opening">{children}</section>;
  return (
    <section aria-labelledby={sectionHeadingId(id)}>
      <h2 id={sectionHeadingId(id)} tabIndex={-1}>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** What one language has to say at this point of the lesson. */
export function InLanguage({
  parts,
  language,
  slot,
}: {
  parts: readonly TextPart[];
  language: LanguageId;
  slot: string;
}) {
  return parts.map((part, index) =>
    part.kind === 'prose' ? (
      <ProseHtml key={index} html={part.html} />
    ) : (
      <LanguageExample
        key={index}
        label={`${slot}, in ${findLanguage(language).name}`}
        language={language}
        code={part.code}
        colored={part.colored}
        output={part.output}
      />
    ),
  );
}

export const titledSections = ({ sections }: PrototypeLesson) =>
  sections.flatMap(({ id, title }) => (title ? [{ id, title }] : []));

/** Makes a change without moving `element` on the screen, however much changes above it. */
export function keepStill(element: Element, change: () => void): void {
  const before = element.getBoundingClientRect().top;
  flushSync(change);
  window.scrollBy({ top: element.getBoundingClientRect().top - before, behavior: 'instant' });
}
