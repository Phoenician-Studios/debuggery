import { useRef } from 'react';
import { Contents } from '../../contents/Contents.tsx';
import { LanguageSwitch } from '../../dsa/LanguageSwitch.tsx';
import { useKeepPlace } from '../../dsa/useKeepPlace.ts';
import { ProseHtml } from '../../practice/ProseHtml.tsx';
import { InLanguage, Section, titledSections, type VariantProps } from './parts.tsx';

/** One switch that stays in view. The whole lesson is in the language it says. */
export function VariantA({ lesson, language, onLanguage }: VariantProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const rememberPlace = useKeepPlace(pageRef, language);
  return (
    <div ref={pageRef}>
      <LanguageSwitch
        language={language}
        onChange={(chosen) => {
          rememberPlace();
          onLanguage(chosen);
        }}
      />
      <Contents sections={titledSections(lesson)} />
      {lesson.sections.map((section) => (
        <Section key={section.id} section={section}>
          {section.parts.map((part, index) =>
            part.kind === 'shared' ? (
              <ProseHtml key={index} html={part.html} />
            ) : (
              <div key={`${index}-${language}`} className="in-language">
                <InLanguage
                  parts={lesson.inLanguage[language][part.slot] ?? []}
                  language={language}
                  slot={part.slot}
                />
              </div>
            ),
          )}
        </Section>
      ))}
    </div>
  );
}
