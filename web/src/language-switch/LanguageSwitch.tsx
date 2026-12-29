import { useId, type CSSProperties, type ReactNode } from 'react';
import { useControlStyle } from '../useIsTakenOver.ts';
import { findLanguage, languageIds, type LanguageId } from '../languages/languages.ts';
import './language-switch.css';

interface LanguageSwitchProps {
  language: LanguageId;
  onChange: (language: LanguageId) => void;
  /** What went wrong with the last change, or null. Left out where nothing can. */
  notice?: ReactNode;
}

/** Radio buttons drawn as one bar, so the arrow keys slide from language to language. */
export function LanguageSwitch({ language, onChange, notice }: LanguageSwitchProps) {
  const name = useId();
  const style = {
    ...useControlStyle(),
    '--chosen': languageIds.indexOf(language),
  } as CSSProperties;
  return (
    <div className="language-bar">
      <fieldset className="language-switch" style={style}>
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
      {notice !== undefined && (
        <div className="language-bar__notice" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
