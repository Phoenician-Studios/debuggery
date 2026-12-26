import { useId, useRef } from 'react';
import { Contents } from '../../contents/Contents.tsx';
import { findLanguage, languageIds, type LanguageId } from '../../dsa/languages.ts';
import { ProseHtml } from '../../practice/ProseHtml.tsx';
import type { TextPart } from '../lesson.ts';
import { InLanguage, keepStill, Section, titledSections, type VariantProps } from './parts.tsx';

/** The idea runs down the page once. Whatever belongs to a language is on a card with tabs. */
export function VariantB({ lesson, language, onLanguage }: VariantProps) {
  return (
    <>
      <Contents sections={titledSections(lesson)} />
      {lesson.sections.map((section) => (
        <Section key={section.id} section={section}>
          {section.parts.map((part, index) =>
            part.kind === 'shared' ? (
              <ProseHtml key={index} html={part.html} />
            ) : (
              <LanguageCard
                key={index}
                slot={part.slot}
                language={language}
                parts={lesson.inLanguage[language][part.slot] ?? []}
                onLanguage={onLanguage}
              />
            ),
          )}
        </Section>
      ))}
    </>
  );
}

interface LanguageCardProps {
  slot: string;
  language: LanguageId;
  parts: readonly TextPart[];
  onLanguage: (language: LanguageId) => void;
}

function LanguageCard({ slot, language, parts, onLanguage }: LanguageCardProps) {
  const name = useId();
  const cardRef = useRef<HTMLDivElement>(null);
  const choose = (chosen: LanguageId) =>
    cardRef.current && keepStill(cardRef.current, () => onLanguage(chosen));
  return (
    <div className="language-card" ref={cardRef}>
      <fieldset className="language-card__tabs">
        <legend className="visually-hidden">Language</legend>
        {languageIds.map((id) => (
          <label key={id}>
            <input
              type="radio"
              className="visually-hidden"
              name={name}
              checked={id === language}
              onChange={() => choose(id)}
            />
            {findLanguage(id).name}
          </label>
        ))}
      </fieldset>
      <div className="language-card__body" key={language}>
        <InLanguage parts={parts} language={language} slot={slot} />
      </div>
    </div>
  );
}
