import { useId, type CSSProperties } from 'react';
import { findLanguage, languageIds, type LanguageId } from './languages.ts';

interface LanguageSwitchProps {
  language: LanguageId;
  onChange: (language: LanguageId) => void;
}

/** Radio buttons drawn as one bar, so the arrow keys slide from language to language. */
export function LanguageSwitch({ language, onChange }: LanguageSwitchProps) {
  const name = useId();
  const position = { '--chosen': languageIds.indexOf(language) } as CSSProperties;
  return (
    <div className="language-bar">
      <fieldset className="language-switch" style={position}>
        <legend className="visually-hidden">Language</legend>
        {languageIds.map((id) => {
          const { name: label, version } = findLanguage(id);
          return (
            <label key={id} className="language-switch__choice">
              <input
                type="radio"
                className="visually-hidden"
                name={name}
                checked={id === language}
                onChange={() => onChange(id)}
              />
              {label} <span className="language-switch__version">{version}</span>
            </label>
          );
        })}
      </fieldset>
    </div>
  );
}
