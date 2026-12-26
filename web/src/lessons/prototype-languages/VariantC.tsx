import { useId } from 'react';
import { findLanguage, languageIds, type LanguageId } from '../../dsa/languages.ts';
import { ProseHtml } from '../../practice/ProseHtml.tsx';
import { glance } from './glance.ts';
import { InLanguage, Section, type VariantProps } from './parts.tsx';

interface VariantCProps extends VariantProps {
  known: LanguageId;
  onKnown: (language: LanguageId) => void;
}

/** Two languages side by side, for somebody who knows one of them already. */
export function VariantC({ lesson, language, onLanguage, known, onKnown }: VariantCProps) {
  const both = [known, language] as const;
  return (
    <>
      <div className="compare-pick">
        <LanguagePick label="I know" value={known} not={language} onChange={onKnown} />
        <LanguagePick label="I’m learning" value={language} not={known} onChange={onLanguage} />
      </div>
      <table className="glance">
        <caption className="visually-hidden">The differences at a glance</caption>
        <thead>
          <tr>
            <td />
            {both.map((id) => (
              <th key={id} scope="col">
                {findLanguage(id).name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {glance[lesson.id].map(({ about, answers }) => (
            <tr key={about}>
              <th scope="row">{about}</th>
              {both.map((id) => (
                <td key={id}>
                  <WithCode text={answers[id]} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {lesson.sections.map((section) => (
        <Section key={section.id} section={section}>
          {section.parts.map((part, index) =>
            part.kind === 'shared' ? (
              <ProseHtml key={index} html={part.html} />
            ) : (
              <div key={index} className="compare">
                {both.map((id) => (
                  <div key={id} className="compare__side">
                    <p className="compare__name">{findLanguage(id).name}</p>
                    <InLanguage
                      parts={lesson.inLanguage[id][part.slot] ?? []}
                      language={id}
                      slot={part.slot}
                    />
                  </div>
                ))}
              </div>
            ),
          )}
        </Section>
      ))}
    </>
  );
}

interface LanguagePickProps {
  label: string;
  value: LanguageId;
  /** The other side's language. Choosing it swaps the two. */
  not: LanguageId;
  onChange: (language: LanguageId) => void;
}

function LanguagePick({ label, value, onChange }: LanguagePickProps) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={({ target }) => {
          const chosen = languageIds.find((each) => each === target.value);
          if (chosen) onChange(chosen);
        }}
      >
        {languageIds.map((each) => (
          <option key={each} value={each}>
            {findLanguage(each).name}
          </option>
        ))}
      </select>
    </div>
  );
}

const WithCode = ({ text }: { text: string }) =>
  text
    .split('`')
    .map((piece, index) => (index % 2 === 1 ? <code key={index}>{piece}</code> : piece));
