import { useId } from 'react';
import type { KeyValueStore } from '../storage/store.ts';
import { tellOthers, useSaved } from '../storage/useSaved.ts';
import type { Setting } from './settings.ts';

interface SettingChoiceProps {
  setting: Setting;
  store: KeyValueStore;
}

/** One setting as a row of radio buttons, with the current value chosen. */
export function SettingChoice({ setting, store }: SettingChoiceProps) {
  const id = useId();
  const current = useSaved(store, setting.read);
  return (
    <fieldset className="setting" aria-describedby={`${id}-about`}>
      <legend>{setting.name}</legend>
      <p id={`${id}-about`}>{setting.about}</p>
      <div className="setting__choices">
        {setting.choices.map(({ value, name, save }) => (
          <label key={value}>
            <input
              type="radio"
              className="visually-hidden"
              name={id}
              checked={value === current}
              onChange={() => {
                save(store);
                tellOthers();
              }}
            />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
